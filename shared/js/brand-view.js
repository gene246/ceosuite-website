/* Each recovered theme needs its own window for its document-ready plugins.
   Keep the original document alive and reveal a same-origin view when ready. */
export function createBrandView() {
  const views = new Map();
  let active, pending, host;
  let motionVisit=0;
  let lastHostUrl = location.href, lastHostState = history.state;
  const pageMeta = 'link[rel~="icon"], link[rel="apple-touch-icon"], link[rel="canonical"], meta[name="description"], meta[property^="og:"], meta[name^="twitter:"]';
  const isSamePage = (a,b) => a.replace(/\/index\.html(?=[?#]|$)/,'/') === b.replace(/\/index\.html(?=[?#]|$)/,'/');

  function rememberHost(traverse) {
    return {url:traverse ? lastHostUrl : location.href, title:document.title, lang:document.documentElement.lang,
      base:traverse ? lastHostUrl : document.baseURI, scroll:window.scrollY, focus:document.activeElement,
      state:traverse ? lastHostState : history.state};
  }

  function hideHost() {
    window.BrandNavigation?.cancel();
    const base = document.createElement('base');
    base.href = host.base;
    document.head.prepend(base);
    host.baseElement = base;
    host.metadata = [...document.head.querySelectorAll(pageMeta)];
    host.metadata.forEach(el=>el.remove());
    host.elements = [...document.body.children].filter(el=>!el.hasAttribute('data-brand-view') && !el.inert);
    host.elements.forEach(el=>{ el.inert = true; });
    window.dispatchEvent(new Event('brand:visibility'));
    host.overflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.querySelectorAll('video,audio').forEach(media=>media.pause());
  }

  function hideActive() {
    if (!active) return;
    active.frame.contentWindow.BrandNavigation?.cancel();
    active.frame.style.visibility = 'hidden';
    active.frame.inert = true;
    active.frame.contentWindow.dispatchEvent(new Event('brand:visibility'));
    active.frame.contentDocument.querySelectorAll('video,audio').forEach(media=>media.pause());
    active = null;
  }

  async function restoreHost(traverse) {
    const visit=motionVisit,previousHost=host,direction=window.BrandPageDirection?.(traverse)||1;
    await active?.frame.contentWindow.BrandPageExit?.(direction);
    if(visit!==motionVisit||host!==previousHost)return;
    hideActive();
    host.baseElement.remove();
    document.head.querySelectorAll(pageMeta).forEach(el=>el.remove());
    document.head.append(...host.metadata);
    host.elements.forEach(el=>{ el.inert = false; });
    window.dispatchEvent(new Event('brand:visibility'));
    document.documentElement.style.overflow = host.overflow;
    document.documentElement.lang = host.lang;
    document.title = host.title;
    if (traverse) host.focus?.focus({preventScroll:true});
    else {
      const main = document.querySelector('main');
      main.tabIndex = -1;
      main.focus({preventScroll:true});
    }
    window.scrollTo(0,traverse ? host.scroll : 0);
    window.BrandPageTransition?.(direction);
    host = null;
    lastHostUrl = location.href;
    lastHostState = history.state;
  }

  function cancel() {
    motionVisit++;
    if (!pending) return;
    clearTimeout(pending.timer);
    pending.source.removeAttribute('aria-busy');
    pending.frame.remove();
    pending = null;
  }

  function metadata(view) {
    const doc = view.frame.contentDocument;
    document.title = doc.title;
    document.documentElement.lang = doc.documentElement.lang;
    view.frame.title = doc.title;
    document.head.querySelectorAll(pageMeta).forEach(el=>el.remove());
    for (const el of doc.head.querySelectorAll(pageMeta)) {
      const copy = el.cloneNode(true);
      if (el.hasAttribute('href')) copy.href = el.href;
      if (el.matches('meta[property="og:image"],meta[property="og:image:secure_url"],meta[name="twitter:image"]') && el.content) {
        copy.content = new URL(el.content,doc.baseURI).href;
      }
      document.head.append(copy);
    }
  }

  async function reveal(view,url,traverse) {
    const visit=motionVisit,direction=window.BrandPageDirection?.(traverse)||1;
    await (active?.frame.contentWindow||window).BrandPageExit?.(direction);
    if(visit!==motionVisit||!view.frame.isConnected)return false;
    if (!host) { host = rememberHost(traverse); hideHost(); }
    if (!traverse) history.pushState({brandView:true,brand:view.brand},'',url);
    if (active !== view) hideActive();
    const previous = views.get(view.brand);
    if (previous && previous !== view) previous.frame.remove();
    views.set(view.brand,view);
    active = view;
    view.frame.inert = false;
    view.frame.style.visibility = 'visible';
    metadata(view);
    const child = view.frame.contentWindow;
    child.dispatchEvent(new Event('brand:visibility'));
    window.BrandPageRemember?.();
    child.BrandPageTransition?.(direction);
    child.focus();
    if (!traverse) {
      const main = child.document.querySelector('main');
      main.setAttribute('tabindex','-1');
      main.focus({preventScroll:true});
      if (!url.hash) child.scrollTo(0,0);
    }
  }

  function open(value,brand,traverse = false) {
    const url = new URL(value,location.href);
    if (url.origin !== location.origin) return false;
    cancel();
    if (host && isSamePage(host.url,url.href)) {
      if (!traverse) history.pushState(host.state,'',url);
      restoreHost(traverse);
      return true;
    }
    const cached = views.get(brand);
    if (cached && isSamePage(cached.frame.contentWindow.location.href,url.href)) {
      reveal(cached,url,traverse);
      return true;
    }
    if (traverse && cached?.frame.contentWindow.BrandNavigation?.restore(url)) {
      reveal(cached,url,true);
      return true;
    }
    const frame = document.createElement('iframe');
    frame.setAttribute('data-brand-view',brand);
    frame.title = brand === 'ceosuite' ? 'CEO SUITE' : 'Work Wise';
    frame.allowFullscreen = true;
    frame.inert = true;
    frame.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;max-width:none;border:0;margin:0;background:white;z-index:2147483647;visibility:hidden';
    const source = (active?.frame.contentDocument || document).querySelector('main');
    const view = {brand,frame,source};
    source.setAttribute('aria-busy','true');
    function fallback() {
      if (pending !== view) return;
      cancel();
      if (traverse) location.replace(url); else location.assign(url);
    }
    async function ready() {
      if (pending !== view || view.revealing) return;
      view.revealing=true;
      try {
        const doc = frame.contentDocument;
        if (!doc || doc.documentElement.dataset.site !== brand || !doc.querySelector('main')) return fallback();
        clearTimeout(view.timer);
        if(await reveal(view,new URL(frame.contentWindow.location.href),traverse)===false)return;
        if(pending!==view)return;
        view.source.removeAttribute('aria-busy');
        delete view.source;
        pending = null;
      } catch { fallback(); }
    }
    view.ready = ready;
    view.timer = setTimeout(fallback,20000);
    pending = view;
    frame.addEventListener('load',ready,{once:true});
    frame.src = url.href;
    document.body.append(frame);
    return true;
  }

  function traverse(state) {
    cancel();
    if (state?.brandView) {
      return open(location.href,state.brand,true);
    } else if (host) {
      // The original router handles traversal within its own earlier entries.
      const same = isSamePage(host.url,location.href);
      restoreHost(true);
      return same;
    }
    return false;
  }

  function trackHost() {
    if (host) return;
    lastHostUrl = location.href;
    lastHostState = history.state;
  }
  window.addEventListener('brand:visit',trackHost);
  window.addEventListener('brand:region',trackHost);
  window.addEventListener('hashchange',trackHost);

  return {
    open, cancel, traverse,
    ready(frame) { if (pending?.frame === frame) pending.ready(); },
    push(frame,url) {
      if (active?.frame !== frame) return;
      history.pushState({brandView:true,brand:active.brand},'',url);
    },
    replace(frame,url) {
      if (active?.frame === frame) history.replaceState(history.state,'',url);
    },
    updated(frame) { if (active?.frame === frame) metadata(active); }
  };
}
