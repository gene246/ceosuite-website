// Content-only motion keeps the header and page geometry stable.
import(new URL('site-search.js',document.currentScript.src));
let pageMotion=0;
function trackPageMotion(animation){
  const token=++pageMotion;
  document.documentElement.classList.add('brand-page-moving');
  animation.finished.catch(()=>{}).then(()=>{if(token===pageMotion)document.documentElement.classList.remove('brand-page-moving');});
}
let motionEntry=window.navigation?.currentEntry?.index;
window.BrandPageRemember=()=>{motionEntry=window.navigation?.currentEntry?.index;};
window.BrandPageDirection=function(traverse=false){
  const next=window.navigation?.currentEntry?.index;
  return traverse?(Number.isFinite(next)&&Number.isFinite(motionEntry)&&next!==motionEntry?Math.sign(next-motionEntry):-1):1;
};
window.BrandPageExit=async function(direction=1){
  const main=document.querySelector('main');
  if(!main||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  main.getAnimations().filter(a=>a.id?.startsWith('brand-page-')).forEach(a=>a.cancel());
  const animation=main.animate([{opacity:1,translate:'0 0'},{opacity:0,translate:(-direction*18)+'px 0'}],{id:'brand-page-exit',duration:140,easing:'ease-in'});
  trackPageMotion(animation);
  await animation.finished.catch(()=>{});
};
window.BrandPageTransition=function(direction=1){
  motionEntry=window.navigation?.currentEntry?.index;
  const main=document.querySelector('main');
  if(!main||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  main.getAnimations().filter(a=>a.id?.startsWith('brand-page-')).forEach(a=>a.cancel());
  const animation=main.animate([{opacity:0,translate:(direction*24)+'px 0'},{opacity:1,translate:'0 0'}],{id:'brand-page-enter',duration:240,easing:'cubic-bezier(.22,1,.36,1)'});
  trackPageMotion(animation);
};

/* Replace the main content of compatible pages. The recovered widget bundles
   on the other templates keep their native document initialization. */
(() => {
  'use strict';
  const root = document.documentElement;
  const base = new URL(root.dataset.siteRoot || './', location.href);
  const site = root.dataset.site;
  const other = site === 'ceosuite' ? 'workwise' : 'ceosuite';
  const otherHome = new URL('../' + other + '/',base);
  const moduleUrl = new URL('brand-view.js',document.currentScript.src);
  const frame = window.frameElement;
  const shell = frame?.hasAttribute('data-brand-view') ? parent.BrandView : null;
  let loadingShell;
  let selection = 0;

  function otherBrandHome(url) {
    const route = window.SiteLocale?.identify(url);
    if (route?.brand === other && route.path === 'index.html') return true;
    return url.origin === otherHome.origin &&
      (url.pathname === otherHome.pathname || url.pathname === otherHome.pathname+'index.html');
  }

  function openView(url,brand = other) {
    if (shell) return shell.open(url.href,brand);
    const selected = ++selection;
    loadingShell ||= import(moduleUrl.href).then(module=>window.BrandView = module.createBrandView());
    loadingShell.then(view=>{
      if (selection === selected) view.open(url.href,brand);
    }).catch(()=>{ if (selection === selected) location.assign(url); });
    return true;
  }

  // This also runs on legacy detail and error pages with the Work Wise footer.
  document.addEventListener('click',event=>{
    if (event.defaultPrevented || event.button || event.ctrlKey || event.shiftKey || event.altKey || event.metaKey) return;
    const a = event.target.closest('a[href]');
    if (!a || a.hasAttribute('download') || (a.target && a.target !== '_self') || a.hasAttribute('data-contact')) return;
    if (!/^https?:$/.test(a.protocol)) return;
    const url = new URL(a.href);
    if (otherBrandHome(url)) {
      event.preventDefault();
      pending?.abort();
      openView(url);
    } else {
      selection++;
      (shell || window.BrandView)?.cancel();
      if (shell && (url.origin !== location.origin || (!url.pathname.startsWith(base.pathname) && !window.SiteLocale?.identify(url)) || !/(\/|\.html)$/.test(url.pathname))) {
        event.preventDefault();
        parent.location.assign(url.href);
      } else if (shell && url.pathname === location.pathname && url.search === location.search && url.hash) {
        event.preventDefault();
        if (url.href !== location.href) {
          history.replaceState(history.state,'',url);
          shell.push(frame,url.href);
        }
        focusPage(url);
      } else if (shell && !root.dataset.siteRoot && a.getAttribute('href') !== '#') {
        event.preventDefault();
        shell.open(url.href,site);
      }
    }
  });
  let pending;
  window.addEventListener('popstate',event=>{
    selection++;
    if (window.BrandView?.traverse(event.state)) event.stopImmediatePropagation();
  });
  if (shell) {
    window.addEventListener('DOMContentLoaded',()=>shell.ready(frame),{once:true});
    window.addEventListener('brand:visit',()=>shell.updated(frame));
  }
  if (!root.dataset.siteRoot || !window.fetch || !window.AbortController) return;
  const directory = path => site === 'ceosuite' && /^(locations\.html|location-listing\/index--[\w-]+\.html)$/.test(path);
  const identity = url => window.SiteLocale?.identify(url);
  const sameBrand = url => url.origin === location.origin && (identity(url)?.brand === site || url.pathname.startsWith(base.pathname));
  const relative = url => identity(url)?.path || url.pathname.slice(base.pathname.length);
  const documentBase = (doc,url) => new URL(doc.querySelector('base[href]')?.getAttribute('href') || '.',url);
  const simple = new Set(['privacy-policy.html', 'terms-of-use.html', ...(site === 'ceosuite'
    ? ['our-brands.html','compare-plans.html','contact-us.html'] : ['why-choose-us.html','spaces.html','locations.html','get-in-touch.html',
      'book-a-tour.html','property-owner.html','booking.html'])]);
  const routes = new Set((window.BRAND_PAGES || []).map(row => row.path));
  const articleListing = path => site === 'workwise' ? path === 'blogs.html' : /^(blog|news)\.html$/.test(path);
  const articleData = new Map();
  async function prepareArticles(doc, url) {
    if (!articleListing(relative(url))) return;
    const file = site === 'workwise' ? 'blogs.js' : relative(url) === 'news.html' ? 'news.js' : 'blog.js';
    const script = [...doc.scripts].find(node => node.getAttribute('src')?.endsWith('/data/' + file) || node.getAttribute('src') === 'data/' + file);
    if (!script) throw Error('Missing article data');
    const href = new URL(script.getAttribute('src'),documentBase(doc,url)).href;
    if (!articleData.has(href)) {
      const loading = new Promise((resolve,reject)=>{
        const node = document.createElement('script');
        node.src = href; node.onload = resolve; node.onerror = ()=>reject(Error('Article data unavailable'));
        document.head.append(node);
      }).catch(error=>{ articleData.delete(href); throw error; });
      articleData.set(href,loading);
    }
    await articleData.get(href);
  }
  // Keep the starting page's initialized sliders, search results and controls for Back.
  const entryMain = document.querySelector('main');
  let entryUrl = new URL(location.href);
  let rendered = new URL(location.href);
  const previousScroll = new Map();
  let chromeReady = false;
  const matchesEntry = url => !entryMain.isConnected && url.pathname === entryUrl.pathname && url.search === entryUrl.search;

  // The original mobile header shares one tap target between the page and its submenu.
  // Preserve the page link and give the disclosure its own keyboard/touch target.
  const mobileItems = [...document.querySelectorAll('header .mobile-menu .primary-menu > .menu > .menu-item-has-children')];
  const menuAnimations = new WeakMap();
  function setSubmenu(item, open) {
    if (item.classList.contains('active') === open) return;
    const list = item.querySelector(':scope > ul');
    if (!list || !list.animate || matchMedia('(prefers-reduced-motion:reduce)').matches) {
      item.classList.toggle('active',open);
      return;
    }
    const measure = ()=>{
      const style = getComputedStyle(list);
      return {maxHeight:list.getBoundingClientRect().height+'px',opacity:style.opacity,marginBottom:style.marginBottom};
    };
    const from = measure();
    menuAnimations.get(list)?.cancel();
    item.classList.toggle('active',open);
    menuAnimations.set(list,list.animate([from,measure()],{duration:280,easing:'cubic-bezier(.25,.7,.25,1)'}));
  }
  mobileItems.forEach((item,i)=>{
    const link = item.querySelector(':scope > a'), list = item.querySelector(':scope > ul');
    if (!link || !list) return;
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'brand-menu-toggle';
    list.id ||= 'mobile-submenu-' + i;
    toggle.setAttribute('aria-controls',list.id);
    toggle.setAttribute('aria-label',link.textContent.trim()+' submenu');
    function syncDisclosure() {
      const expanded = item.classList.contains('active');
      toggle.setAttribute('aria-expanded',String(expanded));
      list.inert = !expanded;
    }
    syncDisclosure();
    link.after(toggle);
    toggle.addEventListener('click',event=>{
      event.stopPropagation();
      const open = !item.classList.contains('active');
      mobileItems.forEach(other=>setSubmenu(other,other===item && open));
    });
    new MutationObserver(syncDisclosure).observe(item,{attributes:true,attributeFilter:['class']});
  });

  function eligible(url) {
    // The standalone Work Wise homepage has no recovered widget lifecycle.
    if (root.dataset.navigationMode === 'view') return false;
    if (!sameBrand(url) || (identity(url) && identity(url).locale !== root.lang)) return false;
    if (matchesEntry(url)) return true;
    const path = relative(url);
    return routes.has(path) && (articleListing(path) || simple.has(path) || /^(blog|news)\/[^/]+\.html$/.test(path)
      || (directory(path) && directory(relative(rendered))));
  }

  const absolute = (value, url) => {
    if (!value || value.startsWith('#') || /^[a-z][a-z0-9+.-]*:/i.test(value)) return value;
    return new URL(value,url).href;
  };
  // Keep the persistent header, footer and loaded styles valid at any URL depth.
  function stabilize(scope, excludeMain, source = document.baseURI) {
    for (const el of scope.querySelectorAll('[href],[src],[srcset],[data-lazy-src],[data-lang-switch-base],[data-product-permalink],[data-product-image]')) {
      if (excludeMain && el.closest('main')) continue;
      for (const key of ['href','src','data-lazy-src','data-lang-switch-base','data-product-permalink','data-product-image']) {
        if (!el.hasAttribute(key) || el.tagName === 'SCRIPT') continue;
        const original = el.getAttribute(key);
        const fixed = absolute(original,source);
        if (fixed !== original) el.setAttribute(key,fixed);
      }
      const set = el.getAttribute('srcset');
      if (set && !set.startsWith('data:')) el.setAttribute('srcset',set.split(',').map(entry => {
        const [src,...sizes] = entry.trim().split(/\s+/);
        return [absolute(src,source),...sizes].join(' ');
      }).join(', '));
    }
  }

  function syncChrome(doc,url) {
    const header = document.querySelector('header');
    if (header.querySelector('.mobile-menu.active')) header.querySelector('.header-close-btn')?.click();
    // Locale links and menu highlighting depend on the destination page.
    const incoming = [...doc.querySelectorAll('header a')];
    const existing = [...header.querySelectorAll('a')];
    if (existing.length === incoming.length) existing.forEach((a,i)=>{
      const other = incoming[i];
      for (const key of ['href','data-lang-switch-base']) {
        if (other.hasAttribute(key)) a.setAttribute(key,absolute(other.getAttribute(key),documentBase(doc,url)));
      }
      if (other.hasAttribute('aria-current')) a.setAttribute('aria-current',other.getAttribute('aria-current'));
      else a.removeAttribute('aria-current');
      if (a.parentElement.tagName === 'LI' && other.parentElement.tagName === 'LI') {
        for (const name of ['current-menu-item','current-menu-parent','current-menu-ancestor','current_page_item']) {
          a.parentElement.classList.toggle(name,other.parentElement.classList.contains(name));
        }
      }
    });
    header.className = doc.querySelector('header').className;
    document.body.className = doc.body.className;
    root.dataset.page = doc.documentElement.dataset.page;
    if (doc.documentElement.dataset.routePage) root.dataset.routePage = doc.documentElement.dataset.routePage;
    else delete root.dataset.routePage;
    if (doc.documentElement.dataset.cmsLocale) root.dataset.cmsLocale = doc.documentElement.dataset.cmsLocale;
    else delete root.dataset.cmsLocale;
    root.dataset.siteRoot = doc.documentElement.dataset.siteRoot;
    document.title = doc.title;
    const metadata = 'link[rel="canonical"],meta[name="description"],meta[property^="og:"],meta[name^="twitter:"],script[type="application/ld+json"]';
    document.head.querySelectorAll(metadata).forEach(node=>node.remove());
    for (const node of doc.head.querySelectorAll(metadata)) document.head.append(document.importNode(node,true));
  }

  function ensureStyles(doc,url) {
    const sheets = new Set([...document.querySelectorAll('link[rel="stylesheet"]')].map(el=>el.href));
    const custom = document.querySelector('link[href$="/brand-forms.css"]');
    for (const link of doc.head.querySelectorAll('link[rel="stylesheet"]')) {
      const href = new URL(link.getAttribute('href'),documentBase(doc,url)).href;
      if (sheets.has(href)) continue;
      const next = link.cloneNode(true);
      next.href = href;
      document.head.insertBefore(next,custom);
    }
  }

  function focusPage(url,position) {
    const main = document.querySelector('main');
    main.setAttribute('tabindex','-1');
    main.focus({preventScroll:true});
    let anchor;
    try { anchor = document.getElementById(decodeURIComponent(url.hash.slice(1))); } catch {}
    if (position != null) window.scrollTo(0,position);
    else if (anchor) anchor.scrollIntoView();
    else window.scrollTo(0,0);
  }

  async function load(url,traverse) {
    pending?.abort();
    const request = new AbortController();
    pending = request;
    const current = document.querySelector('main');
    current.setAttribute('aria-busy','true');
    try {
      const response = await fetch(url,{signal:request.signal});
      if (!response.ok || new URL(response.url).origin !== location.origin) throw Error('Page unavailable');
      const doc = new DOMParser().parseFromString(await response.text(),'text/html');
      const next = doc.querySelector('main');
      if (!next || doc.documentElement.dataset.site !== site || doc.documentElement.lang !== root.lang || !doc.querySelector('header')) throw Error('Different layout');
      await prepareArticles(doc,url);
      if (request.signal.aborted) return;
      const direction=window.BrandPageDirection(traverse);
      await window.BrandPageExit(direction);
      if(request.signal.aborted)return;
      const restoring = matchesEntry(url);
      const listing = !restoring && directory(relative(url)) && directory(relative(rendered));
      if (current === entryMain && !listing) entryUrl = rendered;
      if (!chromeReady) { stabilize(document,true); chromeReady = true; }
      if (listing) stabilize(current,false);
      stabilize(next,false,documentBase(doc,url));
      ensureStyles(doc,url);
      if (!traverse) {
        previousScroll.set(rendered.href,window.scrollY);
        push({brandVisit:true,from:rendered.href},url);
      }
      syncChrome(doc,url);
      if (listing) {
        for (const selector of ['.ceo-location-banner','.js-location-results']) {
          const old = current.querySelector(selector), fresh = next.querySelector(selector);
          if (!old || !fresh) throw Error('Directory layout changed');
          if (selector === '.js-location-results') old.replaceChildren(...fresh.childNodes);
          else old.replaceWith(fresh);
        }
      } else if (restoring) {
        current.replaceWith(entryMain);
      } else {
        // No replay of analytics, payment or document-ready scripts.
        next.querySelectorAll('script').forEach(node=>node.remove());
        current.replaceWith(next);
        window.fillEnquiryFields?.();
        window.Contact?.init();
      }
      rendered = url;
      if (!restoring) window.CMSApplyContent?.();
      window.BrandPageTransition(direction);
      window.dispatchEvent(new CustomEvent('brand:visit',{detail:{restoring}}));
      if (listing) window.ceoSuiteAfterLocationListRendered?.();
      if (!listing || traverse || url.hash) focusPage(url,traverse ? previousScroll.get(url.href) : null);
    } catch (error) {
      if (!request.signal.aborted) {
        console.warn('Opening the page with a document navigation.',error);
        if (traverse || location.href === url.href) location.replace(url);
        else if (shell) shell.open(url.href,site);
        else location.assign(url);
      }
    } finally {
      if (pending === request) { current.removeAttribute('aria-busy'); pending = null; }
    }
  }

  function visit(value) {
    const url = new URL(value,location.href);
    if (!eligible(url)) {
      if (url.origin !== location.origin) return false;
      const destination = identity(url);
      if (destination && destination.brand !== site) return openView(url,destination.brand);
      if (!sameBrand(url)) return false;
      // Legacy widgets need a complete window. Reuse the existing brand view so
      // they initialize normally while the outer document and history persist.
      const path = relative(url);
      if (!shell && !routes.has(path) && path !== '' && path !== 'index.html') return false;
      return url.href === location.href || openView(url,site);
    }
    if (url.href !== location.href) load(url,false);
    return true;
  }
  function push(state,url) {
    if (shell) {
      history.replaceState(state,'',url);
      shell.push(frame,url.href);
    } else history.pushState(state,'',url);
  }
  function restore(url) {
    if (!shell || !sameBrand(url)) return false;
    const inPage = url.pathname === rendered.pathname && (url.search === rendered.search || document.querySelector('.ceo-location-near-you'));
    if (!inPage && !eligible(url)) return false;
    history.replaceState({},'',url);
    window.dispatchEvent(new PopStateEvent('popstate',{state:history.state}));
    if (inPage && url.hash) focusPage(url);
    return true;
  }
  function replace(value) {
    const url = new URL(value,location.href);
    if (url.origin !== location.origin || url.pathname !== location.pathname) return;
    history.replaceState(history.state,'',url);
    rendered = url;
    if (document.querySelector('main') === entryMain) entryUrl = url;
    if (shell) shell.replace(frame,url.href);
  }
  window.BrandNavigation = {visit,push,replace,restore,cancel:()=>pending?.abort()};
  window.addEventListener('brand:region',()=>{ rendered = new URL(location.href); });
  document.addEventListener('click',async event=>{
    if (!event.target.closest('[data-copy-page]')) return;
    try {
      if (navigator.clipboard) await navigator.clipboard.writeText(location.href);
      else {
        const input = document.createElement('textarea');
        input.value = location.href;
        document.body.append(input);
        input.select();
        const copied = document.execCommand('copy');
        input.remove();
        if (!copied) throw Error('Clipboard unavailable');
      }
      window.Contact?.toast('Link copied');
    } catch { window.Contact?.toast('Copy the link from the address bar.'); }
  });
  document.addEventListener('click',event=>{
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const a = event.target.closest('a[href]');
    if (!a || a.hasAttribute('download') || (a.target && a.target !== '_self') || a.hasAttribute('data-contact')) return;
    const href = a.getAttribute('href');
    if (!href || href.startsWith('#') || !/^https?:$/.test(a.protocol)) return;
    const url = new URL(a.href);
    if (a.hasAttribute('data-article-back') && (history.state?.from ||
        (document.referrer && new URL(document.referrer).origin === location.origin && history.length > 1))) {
      event.preventDefault();
      (shell ? parent.history : history).back();
      return;
    }
    if (url.pathname === location.pathname && url.search === location.search && url.hash) return;
    if (visit(url)) event.preventDefault();
  });
  window.addEventListener('popstate',()=>{
    pending?.abort();
    const url = new URL(location.href);
    if (url.pathname === rendered.pathname && (url.search === rendered.search || document.querySelector('.ceo-location-near-you'))) {
      rendered = url;
      return;
    }
    if (eligible(url)) load(url,true);
    else location.reload();
  });
})();
