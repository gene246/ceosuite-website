/* Static equivalents of the original themes' server-backed navigation and filters. */
(function () {
  'use strict';
  const root = document.documentElement;
  const pages = window.BRAND_PAGES || [];
  const site = root.dataset.site;
  import('./career-dialog.js');
  if (site === 'ceosuite') {
    import('./page-arrival.js');
    import('./service-design.js');
    import('./chat-preview.js');
  }
  import('./section-flow.js');
  const regionalNavigation = import('./regional-navigation.js');
  if (site === 'ceosuite') import('./photo-glass.js');
  else import('./office-caption-sizing.js');
  const base = new URL(root.dataset.siteRoot || './', location.href);
  for (const video of document.querySelectorAll('video[data-deferred-src]')) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          if (!video.src) video.src = video.dataset.deferredSrc;
          video.play().catch(() => {});
        } else video.pause();
      }
    }, {rootMargin:'160px'});
    observer.observe(video);
  }
  let params = new URLSearchParams(location.search);
  let page = (root.dataset.routePage || location.pathname).split('/').pop();
  const visit = url => {const destination=window.SiteLocale?.resolve(url)||url;return window.BrandNavigation?.visit(destination)||location.assign(destination);};
  const local = path => new URL(path, base).href;
  const menuButton = site === 'ceosuite' ? document.querySelector('header .header-menu-btn') : null;
  const drawer = menuButton?.closest('header')?.querySelector('.mobile-menu');
  const closeMenu = drawer?.querySelector('.header-close-btn');
  if (closeMenu) {
    drawer.id ||= 'ceosuite-mobile-menu';
    menuButton.setAttribute('aria-controls', drawer.id);
    menuButton.setAttribute('aria-label', 'Open navigation');
    closeMenu.setAttribute('aria-label', 'Close navigation');

    const syncDrawer = () => {
      const open = drawer.classList.contains('active');
      const wasOpen = menuButton.getAttribute('aria-expanded') === 'true';
      drawer.inert = !open;
      menuButton.setAttribute('aria-expanded', String(open));
      if (open && !wasOpen) closeMenu.focus({preventScroll:true});
      if (!open && wasOpen) menuButton.focus({preventScroll:true});
    };
    new MutationObserver(syncDrawer).observe(drawer, {attributes:true, attributeFilter:['class']});
    drawer.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      closeMenu.click();
    });
    syncDrawer();
  }

  // Country headings contain only states with available offices.
  if (site === 'ceosuite' || site === 'workwise') {
    for (const menu of document.querySelectorAll('header.workspace-header .nav-menu,header.workspace-header .primary-menu > .menu')) {
      if (menu.querySelector(':scope > .home-menu-item')) continue;
      const item = document.createElement('li');item.className = 'menu-item home-menu-item';
      const link = document.createElement('a');link.href = local('index.html');link.textContent = 'Home';
      item.append(link);menu.prepend(item);
    }
    for (const menu of document.querySelectorAll('header .about-us-menu > .sub-menu')) {
      const [company, resources] = menu.children;
      const resourceLinks = resources?.querySelector(':scope > ul');
      if (!resourceLinks) continue;
      const faq = company.querySelector('a[href$="frequently-asked-questions.html"]')?.closest('li');
      if (faq) resourceLinks.prepend(faq);
      for (const group of [company,resources]) {
        const heading = group.querySelector(':scope > a[href="#"]');
        if (!heading) continue;
        const label = document.createElement('span');
        label.className = 'about-group-label';
        label.textContent = heading.textContent.trim();
        heading.replaceWith(label);
      }
      menu.classList.add('about-links-panel');
    }
    const triggers = document.querySelectorAll('header.workspace-header :is(.nav-menu,.primary-menu > .menu) > li > a');
    for (const anchor of triggers) {
      const item = anchor.parentElement;
      const directoryLink=/(?:locations\.html|\/location-listing\/?)(?:[?#]|$)/.test(anchor.getAttribute('href')||'');
      if(!directoryLink&&!item.querySelector('a[href*="ceo_loc="]'))continue;
      item.className = 'regional-menu-item';
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = anchor.textContent.trim() || 'Locations';
      const menu = document.createElement('ul');
      menu.className = 'regional-menu-options';
      const mobileMenu=Boolean(item.closest('.mobile-menu'));
      menu.id = 'region-options-' + (mobileMenu ? 'mobile' : 'desktop');
      button.setAttribute('aria-controls',menu.id);
      Promise.all([import('./location-directory.js'),regionalNavigation.then(({regionalContext})=>regionalContext)]).then(([{countryGroups,stateUrl,directory,locationMenuLayout},{settings,locale,current,selectedLanguage,countryName}])=>{
        const groups=countryGroups(site==='workwise'?directory.filter(o=>o.href.includes('/workwise/')):directory,locale);
        const regionsByName=new Map(settings.ceosuite.regions.map(region=>[region.name,region]));
        for(const market of window.CMS_PUBLISHED?.markets||[]) {
          if(market.flag.endsWith('/global.svg')&&!groups.some(group=>group.country===market.name)) {
            groups.push({country:market.name,states:[],homepage:'/'+market.defaultLocale+'/'});
          }
        }
        const order=new Map(settings.ceosuite.regions.map(({code},index)=>[code,index]));
        const grouped=groups.map(group=>({...group,region:regionsByName.get(group.country)}));
        function renderCountry(list,group) {
          const row=document.createElement('li');
          row.className='location-menu-country';
          const {region}=group;
          const label=document.createElement('span');
          label.className='location-country-label';
          // Page snapshots can substitute a different market for the same source text.
          label.translate=false;
          label.textContent=region?countryName(region):group.country;
          const states=document.createElement('ul');
          if(selectedLanguage==='en')states.translate=false;
          for(const state of group.states) {
            const li=document.createElement('li'),link=document.createElement('a');
            link.href=site==='workwise'?local('locations.html'):stateUrl(state.name,state.offices[0].market);link.textContent=state.displayName||state.name;
            if(location.pathname===new URL(link.href).pathname)link.setAttribute('aria-current','page');
            li.append(link);states.append(li);
          }
          if(group.homepage) {
            const li=document.createElement('li'),link=document.createElement('a');
            link.href=group.homepage;link.translate=false;link.textContent=label.textContent;li.append(link);states.append(li);
          }
          row.append(label,states);list.append(row);
        }
        if(site!=='ceosuite') {
          for(const group of grouped)renderCountry(menu,group);
          return;
        }
        grouped.sort((a,b)=>(order.get(a.region?.code)??order.size)-(order.get(b.region?.code)??order.size));
        const {columns,stacked}=locationMenuLayout(grouped,current.region);
        if(mobileMenu) {
          for(const group of stacked)renderCountry(menu,group);
        } else {
          menu.classList.add('location-menu-columns');
          columns.forEach((columnGroups,index)=>{
            if(!columnGroups.length)return;
            const column=document.createElement('li'),list=document.createElement('ul');
            column.className='location-menu-column';
            column.dataset.column=index===0?'left':'right';
            column.setAttribute('role','presentation');
            list.setAttribute('role','presentation');
            for(const group of columnGroups)renderCountry(list,group);
            column.append(list);menu.append(column);
          });
        }
      });
      item.replaceChildren(button,menu);
      function open(value) {
        menu.hidden = !value;
        button.setAttribute('aria-expanded',String(value));
      }
      open(false);
      item.onpointerenter = event=>{if (event.pointerType==='mouse' && !item.closest('.mobile-menu')) open(true)};
      item.onpointerleave = ()=>{if (!item.contains(document.activeElement)) open(false)};
      button.onclick = ()=>open(menu.hidden);
      button.onkeydown = event=>{
        if (event.key==='ArrowDown') {event.preventDefault();open(true);menu.querySelector('a')?.focus();}
      };
      item.onkeydown = event=>{if (event.key==='Escape') {open(false);button.focus();}};
      item.onfocusout = event=>{if (!item.contains(event.relatedTarget)) open(false);};
      document.addEventListener('pointerdown',event=>{if (!item.contains(event.target)) open(false);});
    }
  }
  function addBrandLink() {
    if (site === 'ceosuite') return;
    const actions = document.querySelector('.concept-hero .concept-actions');
    if (site === 'ceosuite' || !actions || actions.querySelector('.sister-brand')) return;
    const link = document.createElement('a');
    link.className = 'sister-brand';
    link.href = local(site === 'ceosuite' ? '../workwise/' : '../ceosuite/');
    link.textContent = site === 'ceosuite' ? 'Work Wise' : 'CEO SUITE';
    actions.append(link);
  }
  addBrandLink();
  window.addEventListener('brand:visit',addBrandLink);
  function linkBrandPhotos() {
    for (const card of document.querySelectorAll('main .brand-card')) {
      const media=card.querySelector('.brand-card-media'),button=card.querySelector('.brand-card-copy a');
      if(!media||!button)continue;
      const wise=!!card.querySelector('#work-wise-brand');
      const destination=new URL(wise?'../workwise/index.html':'index.html',new URL('our-brands.html',base));
      button.href=destination.href;
      card.dataset.brandPhoto=wise?'workwise':'ceosuite';
      if(media.tagName!=='A') {
        const link=document.createElement('a');
        link.className=media.className;link.href=button.href;
        link.setAttribute('aria-label',wise?'Work Wise homepage':'CEO SUITE homepage');
        link.append(...media.childNodes);media.replaceWith(link);
      }
    }
  }
  linkBrandPhotos();
  window.addEventListener('brand:visit',linkBrandPhotos);
  function setupEnquiryOptions() {
    const container = document.querySelector('[data-enquiry-options]');
    if (!container || container.dataset.ready) return;
    const select = container.querySelector('[name="enquiryType"]');
    function showPanel() {
      for (const panel of container.closest('main').querySelectorAll('[data-enquiry-panel]')) {
        panel.hidden = panel.dataset.enquiryPanel !== select.value;
      }
    }
    const query = new URLSearchParams(location.search);
    const type = query.get('type');
    if ([...select.options].some(option=>option.value===type)) select.value = type;
    const message = container.querySelector('[data-enquiry-panel="'+select.value+'"] textarea[name="message"]');
    if (message && query.has('room')) message.value = query.get('room');
    select.addEventListener('change',()=>{
      showPanel();
      if (select.value==='booking') document.getElementById('workspace-booking')?.scrollIntoView();
    });
    container.dataset.ready = 'true';
    showPanel();
  }
  setupEnquiryOptions();
  window.addEventListener('brand:visit',setupEnquiryOptions);
  async function showTestimonials() {
    const section = document.querySelector('.stagger-stories');
    if (!section) return;
    const {mountTestimonials} = await import('./stagger-testimonials.js');
    if (section.isConnected) mountTestimonials(section);
  }
  showTestimonials();
  window.addEventListener('brand:visit',showTestimonials);
  let removeGlobe;
  async function showOfficeGlobe() {
    removeGlobe?.();
    removeGlobe = null;
    const home = document.querySelector('main.ceo-home-flow');
    const anchor = home?.querySelector(':scope > .ceo-premium-workspace') || document.querySelector('main:not(.ceo-home-flow):has(> .concept-hero) > :is(.company-services,.wise-service-spaces-card-v3)');
    if (!anchor) return;
    const {mountGlobe} = await import('./office-globe.js');
    if (anchor.isConnected && !document.querySelector('.office-atlas')) {
      removeGlobe = mountGlobe(anchor,site,base);
    }
  }
  showOfficeGlobe();
  window.addEventListener('brand:visit',showOfficeGlobe);
  async function showOfficeCarousel() {
    const source = site === 'workwise'
      ? document.querySelector('main .wise-available-locations-card')
      : document.querySelector('main:not(.ceo-home-flow) .ceo-featured-workspace');
    if (!source) return;
    const {mountOfficeCarousel} = await import('./office-carousel.js');
    if (source.isConnected) mountOfficeCarousel(source,base);
  }
  showOfficeCarousel();
  window.addEventListener('brand:visit',showOfficeCarousel);
  const slugify = value => String(value || '').normalize('NFKC').trim().toLowerCase().replace(/\s+/g, '-');
  const stop = event => { event.preventDefault(); event.stopImmediatePropagation(); };
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  if (site === 'ceosuite') {
    import('./card-glass.js');
    import('./premium-workspace-cards.js');
  }
  import('./enquiry-flow.js');
  import('./office-comparison.js');
  const atlasSheet=document.createElement('link');atlasSheet.rel='stylesheet';atlasSheet.href=local('../shared/css/atlas-navigation.css');document.head.append(atlasSheet);
  import('./company-photo-orbit.js');
  let stopCounters;
  function setupCounters() {
    stopCounters?.();
    const frames = new Set(), animations = new Set();
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        const el = entry.target, end = Number(el.dataset.number);
        const format = value => value.toLocaleString('en-US') + (el.dataset.sign || '');
        if (reducedMotion.matches) { el.textContent = format(end); continue; }
        const start = performance.now();
        function step(now) {
          const progress = Math.min((now-start)/700,1);
          el.textContent = format(Math.round(end*(1-(1-progress)**3)));
          if (progress < 1) {
            const id = requestAnimationFrame(time => { frames.delete(id); step(time); });
            frames.add(id);
          } else {
            el.classList.add('stat-complete');
            const pop = el.animate([{transform:'scale(1)'},{transform:'scale(1.045)',offset:.4},{transform:'scale(1)'}],
              {id:'stat-completion',duration:380,easing:'ease-out'});
            animations.add(pop);
            pop.finished.then(()=>animations.delete(pop),()=>animations.delete(pop));
          }
        }
        step(start);
      }
    },{threshold:.6});
    document.querySelectorAll('.counter-number').forEach(el => {
      el.classList.remove('stat-complete');
      observer.observe(el);
    });
    stopCounters = () => { observer.disconnect(); frames.forEach(cancelAnimationFrame); animations.forEach(a=>a.cancel()); };
  }
  setupCounters();
  window.addEventListener('brand:visit',setupCounters);
  let stopStars;
  let starGeneration = 0;
  const heroMasthead = document.querySelector('header');
  if (heroMasthead) new ResizeObserver(() => {
    root.style.setProperty('--home-header-height',heroMasthead.getBoundingClientRect().height+'px');
  }).observe(heroMasthead);
  async function setupPricingStars() {
    const generation = ++starGeneration;
    stopStars?.();
    const canvases = [...document.querySelectorAll('.ceo-home .pricing-stars')];
    if (!canvases.length || root.dataset.theme==='ivory') return;
    const {mountPricingStars} = await import('./pricing-stars.js');
    if (generation !== starGeneration) return;
    const cleanups = canvases.filter(canvas=>canvas.isConnected).map(mountPricingStars);
    stopStars = () => cleanups.forEach(stop=>stop?.());
  }
  setupPricingStars();
  window.addEventListener('brand:visit',setupPricingStars);
  const motionEase = 'cubic-bezier(.23,1,.32,1)';
  const detailAnimations = new Map();
  document.addEventListener('click',event=>{
    const summary = event.target.closest('main details:not(.atlas-filter) > summary');
    if (!summary || event.defaultPrevented || reducedMotion.matches || !summary.animate) return;
    event.preventDefault();
    const details = summary.parentElement;
    const expanding = details.dataset.moving ? details.dataset.moving === 'close' : !details.open;
    const from = details.getBoundingClientRect().height;
    detailAnimations.get(details)?.cancel();
    // Measure both native states, including the article border and FAQ padding.
    details.open = expanding;
    const to = details.getBoundingClientRect().height;
    details.open = true;
    details.dataset.moving = expanding ? 'open' : 'close';
    const animation = details.animate([{height:from+'px'},{height:to+'px'}],{
      duration:280,easing:'cubic-bezier(.25,.7,.25,1)'
    });
    detailAnimations.set(details,animation);
    animation.onfinish = ()=>{
      if (detailAnimations.get(details) !== animation) return;
      details.open = expanding;
      delete details.dataset.moving;
      detailAnimations.delete(details);
    };
  });
  reducedMotion.addEventListener('change',()=>{
    if (reducedMotion.matches) detailAnimations.forEach(animation=>animation.finish());
  });
  // The recovered themes toggle max-height between zero and max-content, which
  // snaps. A one-row grid can interpolate the full panel at any text size.
  let disclosureId = 0;
  function wrapDisclosure(panel) {
    const track = document.createElement('div');
    const clip = document.createElement('div');
    track.className = 'disclosure-track';
    clip.className = 'disclosure-clip';
    panel.before(track);
    track.append(clip);
    clip.append(panel);
    panel.id ||= 'workspace-disclosure-' + ++disclosureId;
    return track;
  }
  let anchorController;
  function holdDisclosurePosition(header, closingTrack, top) {
    anchorController?.abort();
    const controller = new AbortController();
    anchorController = controller;
    // Only compensate for the sibling folding above the selected question.
    // Yield immediately if the visitor starts scrolling or using another control.
    for (const type of ['wheel','touchmove','pointerdown','keydown','brand:visit']) {
      window.addEventListener(type,()=>controller.abort(),{capture:true,passive:true,signal:controller.signal});
    }
    function follow() {
      if (controller.signal.aborted) return;
      const shift = header.getBoundingClientRect().top - top;
      if (Math.abs(shift) > .5) window.scrollBy({top:shift,behavior:'instant'});
      if (header.isConnected && closingTrack.getAnimations().length) requestAnimationFrame(follow);
      else controller.abort();
    }
    follow();
  }
  function setupDisclosures() {
    // Normalize native FAQ rows into the same accessible, animated disclosure
    // structure. Keep filter dropdowns native and leave headings outside the pool.
    for (const first of document.querySelectorAll('main details:not(.atlas-filter)')) {
      if (!first.isConnected || !first.querySelector(':scope > summary')) continue;
      const group = document.createElement('div');
      group.className = 'native-faq-group';
      first.before(group);
      let details = first;
      while (details?.matches('details:not(.atlas-filter)')) {
        const summary = details.querySelector(':scope > summary');
        if (!summary) break;
        const next = details.nextElementSibling;
        const item = document.createElement('div');
        item.className = 'faq-item' + (details.open ? ' active' : '');
        if (details.id) item.id = details.id;
        const header = document.createElement('div');
        header.className = 'faq-question';
        header.append(...summary.childNodes);
        summary.remove();
        const answer = document.createElement('div');
        answer.className = 'faq-answer';
        answer.append(...details.childNodes);
        item.append(header, answer);
        group.append(item);
        details.remove();
        details = next;
      }
    }
    // The recovered search reads innerText, including answers in inactive tabs.
    // Inert keeps their controls out of the tab order while preserving search.
    for (const tab of document.querySelectorAll('.faq-tab-content:not([data-disclosure-tab])')) {
      tab.dataset.disclosureTab = '';
      const syncTab = ()=>{ tab.inert = !tab.classList.contains('active'); };
      syncTab();
      new MutationObserver(syncTab).observe(tab,{attributes:true,attributeFilter:['class']});
    }
    const headers = document.querySelectorAll('main .faq-question,main .postition-title,main .button-collpase');
    for (const header of headers) {
      const item = header.parentElement;
      const panel = header.nextElementSibling;
      if (item.hasAttribute('data-disclosure') || !panel?.matches('.faq-answer,.position-content,.available-service-button-collpase-content')) continue;
      wrapDisclosure(panel);
      const title = header.querySelector('.position-title') || (header.matches('.button-collpase') && header.querySelector('p')) || header;
      let button = title;
      if (title.tagName !== 'BUTTON') {
        button = document.createElement('button');
        button.type = 'button';
        button.className = 'disclosure-button';
        button.textContent = title.textContent.trim() || 'Plan Details';
        title.replaceChildren(button);
      }
      button.setAttribute('aria-controls',panel.id);
      item.dataset.disclosure = '';
      item.classList.add('glass-disclosure');
      const sync = open=>{
        item.classList.toggle('active',open);
        panel.inert = !open;
        button.setAttribute('aria-expanded',String(open));
      };
      sync(item.classList.contains('active'));
      header.addEventListener('click',event=>{
        // Leave the Apply and Book links inside the same header to their own handlers.
        const action = event.target.closest('a,button');
        if (action && action !== button) return;
        event.stopImmediatePropagation();
        const open = !item.classList.contains('active');
        const top = header.getBoundingClientRect().top;
        let closingAbove;
        if (!header.matches('.button-collpase')) {
          for (const sibling of item.parentElement.children) {
            if (sibling === item || !sibling.hasAttribute('data-disclosure')) continue;
            const track = sibling.querySelector('.disclosure-track');
            const close = open && sibling.classList.contains('active');
            const above = sibling.compareDocumentPosition(item) & Node.DOCUMENT_POSITION_FOLLOWING;
            if (above && (close || track.getAnimations().length)) {
              closingAbove = track;
            }
            if (close) sibling.dispatchEvent(new Event('disclosure:close'));
          }
        }
        sync(open);
        if (closingAbove) holdDisclosurePosition(header,closingAbove,top);
      },true);
      item.addEventListener('disclosure:close',()=>sync(false));
    }
    for (const bar of document.querySelectorAll('.js-compare-mobile:not([data-disclosure])')) {
      const button = bar.querySelector('.show-location-compare-list');
      const panel = bar.querySelector('.location-compare-list');
      if (!button || !panel) continue;
      wrapDisclosure(panel);
      bar.dataset.disclosure = '';
      button.setAttribute('aria-label','Selected locations');
      button.setAttribute('aria-controls',panel.id);
      button.setAttribute('aria-expanded','false');
      panel.inert = true;
      button.addEventListener('click',event=>{
        event.stopImmediatePropagation();
        const open = bar.classList.toggle('active');
        button.classList.toggle('active',open);
        button.setAttribute('aria-expanded',String(open));
        panel.inert = !open;
      },true);
    }
  }
  function styleFaqPage() {
    if(site!=='ceosuite')return;
    const root=document.querySelector('.ceo-faq');
    if(!root || !root.querySelector('#faqSearch') || root.classList.contains('faq-directory'))return;
    root.classList.add('faq-directory');
    const search=root.querySelector('#faqSearch');
    const sidebar=search.parentElement.parentElement;
    const layout=sidebar.parentElement;
    layout.classList.add('faq-directory-layout');
    sidebar.classList.add('faq-directory-sidebar');
    sidebar.nextElementSibling.classList.add('faq-directory-answers');
    const heading=sidebar.querySelector('h1');
    const intro=document.createElement('div');intro.className='faq-directory-intro';
    const eyebrow=document.createElement('p');eyebrow.className='faq-directory-eyebrow';eyebrow.textContent='CEO SUITE · YOUR QUESTIONS, ANSWERED';
    const description=heading.nextElementSibling;
    intro.append(eyebrow,heading,description);
    layout.before(intro);
    search.parentElement.classList.add('faq-directory-search');
    search.setAttribute('aria-label','Search frequently asked questions');
    search.placeholder='Search questions…';
    search.parentElement.querySelector('button')?.setAttribute('aria-label','Search questions');
    const tabs=root.querySelectorAll('.faq-tab');
    tabs[0]?.parentElement.parentElement.classList.add('faq-directory-topics');
    tabs.forEach(tab=>tab.setAttribute('data-ceo-button',''));
    const support=root.querySelector('.faq-directory-answers > .faq-content');
    if(support){
      support.classList.add('faq-directory-support');
      const link=support.querySelector('a');
      if(link){link.href=local('contact-us.html');link.classList.add('workspace-learn');}
    }
  }
  styleFaqPage();
  setupDisclosures();
  import('./liquid-accordion.js');
  window.addEventListener('brand:visit',setupDisclosures);

  document.addEventListener('change',event=>{
    if (!event.target.matches('[data-tour-office]')) return;
    const choice = event.target.selectedOptions[0];
    if (!choice) return;
    const tour = event.target.closest('.office-tour');
    const frame = tour.querySelector('iframe');
    frame.title = '3D virtual tour · '+choice.text;
    frame.src = choice.value;
    tour.querySelector('.office-tour-controls a').href = choice.value;
    const officeLink = tour.querySelector('[data-tour-location]');
    if (officeLink && choice.dataset.officeHref) officeLink.href = choice.dataset.officeHref;
  });

  // Touch browsers can defer :active until they distinguish a tap from a scroll.
  let pressed;
  function releasePress() {
    pressed?.removeAttribute('data-touch-press');
    pressed = null;
  }
  document.addEventListener('pointerdown',event=>{
    if (event.pointerType !== 'touch' || !event.isPrimary || reducedMotion.matches) return;
    releasePress();
    pressed = event.target.closest('button:enabled,a[href]');
    pressed?.setAttribute('data-touch-press','');
  },{passive:true});
  for (const type of ['pointerup','pointercancel']) {
    window.addEventListener(type,event=>{ if (event.isPrimary && event.pointerType === 'touch') releasePress(); },true);
  }
  window.addEventListener('blur',releasePress);

  function mountContactDock() {
    if(site!=='ceosuite'||document.querySelector('.regional-contact-dock'))return;
    const source=document.querySelector('header a[href^="tel:"]');
    const whatsapp=document.querySelector('.workspace-whatsapp');
    if(!source||!whatsapp)return;
    let call=document.querySelector('.workspace-call');
    if(!call){
      call=document.createElement('a');call.className='workspace-call';
      call.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.1-8.7A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8 10a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2Z"/></svg><span></span>';
      whatsapp.before(call);
    }
    call.href=source.href;
    const number=source.textContent.trim().replace(/\s+/g,' ');
    call.querySelector('span').textContent=number;
    call.setAttribute('aria-label','Call CEO SUITE '+number);
    whatsapp.title='Chat on WhatsApp';
  }
  mountContactDock();
  window.addEventListener('brand:visit',mountContactDock);

  function mountInteriorHero() {
    const main = document.querySelector('main');
    const first = main?.firstElementChild;
    if (!first || main.querySelector('.interior-hero') || (site === 'ceosuite' && first.matches('.ceo-faq,.ceo-news,.ceo-blogs_list'))) return;
    const story = first.matches('.ceo-blog-detail,.ceo-news-detail');
    const job = first.matches('.ceo-career-detail');
    const bookingDetail = first.matches('.ceo-booking-form-and-image-slider');
    const bookingSteps = main.querySelector(':scope > .workwise-booking-step');
    const catalog = first.querySelector('.woocommerce-products-header__title');
    const fallback = !root.dataset.siteRoot && first.matches('.section') && !first.querySelector('.loc-hero');
    if (!(story || job || bookingDetail || bookingSteps || catalog || fallback || main.matches('.plan-comparison') ||
        first.matches('.ceo-faq,.ceo-news,.ceo-blogs_list,.ceo-common-content,.workwise-common-content'))) return;

    let title = main.querySelector('h1') || first.querySelector('.js-booking-heading,h3,h5');
    if (bookingSteps) {
      title = document.createElement('h1');
      title.textContent = 'Book Your Workspace';
    }
    if (!title || !title.textContent.trim()) return;
    const hero = document.createElement('section');
    hero.className = 'interior-hero';
    const lead = story && title.parentElement.querySelector(':scope > .mb-5 > img:only-child');
    const photo = lead || document.createElement('img');
    if (lead) {
      hero.classList.add('interior-hero--feature');
      const holder = lead.parentElement;
      lead.remove();
      if (!holder.textContent.trim()) holder.remove();
    } else {
      const meeting = bookingSteps || bookingDetail || main.matches('.plan-comparison');
      const asset = site === 'workwise'
        ? (meeting ? 'sites/2/2026/07/Meeting-Room-1024x572.png' : 'sites/2/2026/06/Private-Office-1024x576.jpeg')
        : (meeting ? '2026/08/Kuala-Lumpur-Maxis-Meeting-room-1.jpg' : story || job ? '2026/06/Business-Lounge.jpg' : '2026/06/Reception.jpg');
      photo.src = local('img/uploads/'+asset);
      photo.alt = '';
    }
    photo.loading = 'eager';
    photo.decoding = 'async';
    // Keep booking callbacks and career applications scoped to their original section.
    if (job) (title.closest('.bg-ghost-white1') || title).before(hero);
    else if (story || bookingDetail) title.before(hero);
    else main.prepend(hero);
    if (title.tagName !== 'H1') {
      const heading = document.createElement('h1');
      for (const attr of title.attributes) heading.setAttribute(attr.name,attr.value);
      heading.append(...title.childNodes);
      title.replaceWith(heading);
      title = heading;
    }
    title.id ||= 'interior-title';
    hero.setAttribute('aria-labelledby',title.id);
    hero.append(title,photo);
  }
  mountInteriorHero();
  window.addEventListener('brand:visit',mountInteriorHero);
  document.addEventListener('DOMContentLoaded',mountInteriorHero,{once:true});

  const gallery = document.querySelector('.concept-hero');
  if (gallery) {
    const photos = [...gallery.querySelectorAll('.concept-photos img')];
    const stage = gallery.querySelector('.gallery-stage');
    const frame = gallery.querySelector('.concept-photos');
    const previews = [];
    let current = 0;
    const format = value => String(value).padStart(2,'0');
    const manual = site === 'workwise';
    if (stage && manual) {
      for (let offset=1; offset<=Math.min(2,photos.length-1); offset++) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'gallery-preview';
        button.dataset.shift = String(offset);
        const image = new Image();
        image.alt = '';
        button.append(image);
        stage.append(button);
        previews.push(button);
      }
    }
    let requested = 0;
    let decoding;
    let fade;
    let timer;
    let onScreen = !window.IntersectionObserver;
    const slideInterval = 3500;

    function updateCaption(automatic) {
      const caption = gallery.querySelector('[aria-live]');
      if (caption) {
        caption.setAttribute('aria-live',automatic ? 'off' : 'polite');
        caption.href = local(photos[current].dataset.destination);
        caption.textContent = manual ? photos[current].alt : 'Visit '+photos[current].alt;
      }
      const count = gallery.querySelector('.gallery-count');
      if (count) count.textContent = format(current+1)+' / '+format(photos.length);
      previews.forEach((button,i)=>{
        const index = (current+i+1) % photos.length;
        button.firstElementChild.src = photos[index].src;
        button.setAttribute('aria-label','Show photograph '+(index+1)+': '+photos[index].alt);
      });
    }
    async function selectPhoto(offset, automatic = false) {
      if (automatic && decoding) return;
      requested = (requested + offset + photos.length) % photos.length;
      const target = requested;
      const incoming = photos[target];
      decoding = incoming;
      if (!automatic) syncMotion();
      incoming.loading = 'eager';
      try {
        await incoming.decode();
      } catch {
        // Keep the last good photograph on screen if this file cannot load.
        if (!incoming.naturalWidth) return;
      } finally {
        if (decoding === incoming) decoding = null;
      }
      // Finish the current dissolve before showing the latest selection.
      if (fade) await fade.finished;
      if (target !== requested || target === current || (automatic && !frame.classList.contains('photo-moving'))) return;
      const outgoing = photos[current];
      current = target;
      outgoing.setAttribute('aria-hidden','true');
      incoming.hidden = false;
      updateCaption(automatic);
      if (!reducedMotion.matches && incoming.animate) {
        fade = incoming.animate([{opacity:0},{opacity:1}],{id:'hero-photo-dissolve',duration:720,easing:'ease-in-out'});
        await fade.finished;
        fade = null;
      }
      outgoing.hidden = true;
      outgoing.removeAttribute('aria-hidden');
    }
    function syncMotion() {
      const moving = photos.length > 1 && onScreen && !reducedMotion.matches && !document.hidden &&
        frame.isConnected && !frame.closest('[inert]') && !window.frameElement?.inert;
      frame.classList.toggle('photo-moving',moving);
      clearInterval(timer);
      if (moving) timer = setInterval(()=>selectPhoto(1,true),slideInterval);
      else fade?.finish();
    }
    if (photos.length) {
      updateCaption(false);
      if (window.IntersectionObserver) {
        new IntersectionObserver(([entry])=>{
          onScreen = entry.isIntersecting;
          syncMotion();
        }).observe(frame);
      }
      document.addEventListener('visibilitychange',syncMotion);
      window.addEventListener('brand:visibility',syncMotion);
      window.addEventListener('brand:visit',syncMotion);
      reducedMotion.addEventListener('change',syncMotion);
      syncMotion();
      gallery.querySelector('.gallery-navigation')?.addEventListener('click',event=>{
        const step=event.target.closest('button[data-gallery-step]');
        if(step) {syncMotion();selectPhoto(Number(step.dataset.galleryStep));}
      });
      if (manual) {
        gallery.addEventListener('click',event=>{
          const button = event.target.closest('button[data-shift]');
          if (button) {syncMotion();selectPhoto(Number(button.dataset.shift));}
        });
        gallery.querySelector('.workspace-gallery')?.addEventListener('keydown',event=>{
          if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
          event.preventDefault();
          syncMotion();selectPhoto(event.key === 'ArrowRight' ? 1 : -1);
        });
        let start;
        frame.addEventListener('pointerdown',event=>{
          if (event.isPrimary && event.pointerType !== 'mouse' && !event.target.closest('button')) start = {x:event.clientX,y:event.clientY};
        });
        frame.addEventListener('pointercancel',()=>{ start = null; });
        frame.addEventListener('pointerup',event=>{
          if (!start) return;
          const dx = event.clientX-start.x, dy = event.clientY-start.y;
          start = null;
          if (Math.abs(dx)>42 && Math.abs(dx)>Math.abs(dy)*1.4) {syncMotion();selectPhoto(dx<0 ? 1 : -1);}
        });
      }
    }
  }

  const masthead = document.querySelector('header.workspace-header,header.site-header');
  if (masthead) {
    let lift = 0;
    let lastY = scrollY;
    let lastTime = performance.now();
    let scheduled = false;
    function paintHeader(offset) {
      lift = offset;
      root.style.setProperty('--nav-lift',offset+'px');
      masthead.style.setProperty('--nav-opacity',String(1-offset/Math.max(1,masthead.offsetHeight)));
      masthead.toggleAttribute('data-nav-moving',offset > 0);
    }
    function resetHeader() {
      lastY = scrollY;
      lastTime = performance.now();
      paintHeader(0);
    }
    function followScroll(now) {
      scheduled = false;
      const height = masthead.offsetHeight;
      const y = Math.max(0,Math.min(scrollY,document.documentElement.scrollHeight-innerHeight));
      const dy = y-lastY;
      const elapsed = Math.max(8,now-lastTime);
      lastY = y;
      lastTime = now;
      if (root.dataset.theme === 'ivory' || reducedMotion.matches || y <= height || masthead.querySelector(':focus-visible,.mobile-menu.active') ||
          masthead.querySelector('.search-box')?.getClientRects().length || document.body.classList.contains('nav-open')) {
        if (lift) paintHeader(0);
        return;
      }
      const sharpRise = dy < -28 && (-dy/elapsed > 1.35 || -dy >= height);
      const next = sharpRise ? 0 : Math.max(0,Math.min(height,lift + dy*(dy < 0 ? 2 : 1)));
      if (next !== lift) paintHeader(next);
    }
    window.addEventListener('scroll',()=>{
      if (!scheduled) { scheduled = true; requestAnimationFrame(followScroll); }
    },{passive:true});
    for (const type of ['resize','pageshow','brand:visit','brand:visibility']) window.addEventListener(type,resetHeader);
    masthead.addEventListener('focusin',resetHeader);
    masthead.addEventListener('pointerdown',resetHeader,{passive:true});
    reducedMotion.addEventListener('change',resetHeader);
  }

  // Reveal each heading or card once, including content introduced by a partial visit.
  // Start from readable content so an interrupted transition cannot leave it hidden.
  if (window.IntersectionObserver && Element.prototype.animate) {
    const seen = new WeakSet();
    const running = new Set();
    const premiumCard = '.ceo-premium-workspace .swiper-slide > a.group';
    const wiseCard = ':is(.wise-service-spaces-card-v3,.wise-space-listing) .grid > .scroll-up,.workwise-booking-step .grid > .group:has(label h5)';
    const cards = [
      premiumCard,wiseCard,'.ceo-two-columns-card-with-image .grid>div',
      '[data-directory-row],[data-solution-choice],.plan-grid>article,.company-services>div>article',
      '.ceo-service-benefit-list .grid>div,.workwise-inclusions .grid>div,.wise-content-card-with-icon .grid>div',
      '.ceo-blogs_list .grid>a,.ceo-news .grid>a,.js-location-results>div,.products>li.product,.post-grid>.post-card,.concept-table'
    ].join(',');
    const borderedSections = [
      '.ceo-premium-workspace,.wise-service-spaces-card-v3,.ceo-available-services,.ceo-two-columns-card-with-image',
      '.workwise-inclusions,.ceo-service-benefit-list,.ceo-location-detail-workplace-highlights,.workwise-commitments-list',
      '.ceo-blogs_list,.ceo-news,.ceo-faq,.ceo-open-position,.office-tour,.booking-enquiry,.ceo-location-list,.wise-available-locations-card'
    ].join(',');
    const text = 'main p';
    const excluded = '.office-arc,.swiper,.concept-hero,form,dialog,[role="dialog"],.office-tour-controls,button,details';
    const photos = 'main .flow-photo-mosaic img,main img[class*="object-cover"],main .blog-content img,main .article__hero,main .wp-post-image';
    // Use the viewport: many of the recovered photo cards have a non-scrolling
    // overflow:hidden wrapper, which would own a CSS view() timeline.
    const nearby = new Set();
    let photoFrame = 0;
    function paintPhotos() {
      photoFrame = 0;
      if (reducedMotion.matches || document.hidden || window.frameElement?.inert) return;
      const viewport = innerHeight;
      const samples = Array.from(nearby,image=>{
        const rect = image.getBoundingClientRect();
        // Measure the resting photograph, not the position animated last frame.
        const shift = parseFloat(image.style.getPropertyValue('--scroll-shift')) || 0;
        const top = rect.top-shift;
        // Fully open after the first 15% of viewport travel, regardless of image height.
        const distance = viewport * .15;
        const progress = Math.max(0,Math.min(1,(viewport-top)/distance));
        const eased = progress*progress*(3-2*progress);
        return [image,eased];
      });
      for (const [image,progress] of samples) {
        const remaining = 1-progress;
        image.style.setProperty('--scroll-opacity',(1-.18*remaining).toFixed(4));
        image.style.setProperty('--scroll-shift',(28*remaining).toFixed(2)+'px');
        image.style.setProperty('--photo-inset-x',(22*remaining).toFixed(4)+'%');
        image.style.setProperty('--photo-inset-y',(10*remaining).toFixed(4)+'%');
        image.style.setProperty('--photo-scale','1');
      }
    }
    function queuePhotos() {
      if (!photoFrame && nearby.size && !reducedMotion.matches) photoFrame = requestAnimationFrame(paintPhotos);
    }
    const photoObserver = new IntersectionObserver(entries=>{
      for (const entry of entries) {
        if (entry.isIntersecting) nearby.add(entry.target);
        else nearby.delete(entry.target);
      }
      queuePhotos();
    },{rootMargin:'64px 0px'});
    window.addEventListener('scroll',queuePhotos,{passive:true});
    window.addEventListener('resize',queuePhotos);
    window.addEventListener('brand:visibility',queuePhotos);
    reducedMotion.addEventListener('change',queuePhotos);

    // Keep the original text, inline emphasis and line breaks. The temporary
    // word wrappers live only for the duration of a reveal.
    const shimmerObserver = new IntersectionObserver(entries => {
      for (const entry of entries) entry.target.classList.toggle('hero-shimmer-visible',entry.isIntersecting);
    });
    async function revealHero(heading) {
      if (site === 'ceosuite') return; // The shared page arrival owns the opening sequence.
      heading.classList.remove('hero-resting-shimmer','hero-shimmer-visible');
      const main = heading.closest('main');
      const hero = main?.firstElementChild;
      if (!hero || !hero.contains(heading)) return;
      const entrance = [];
      function play(el, frames, options) {
        const animation = el.animate(frames,options);
        running.add(animation);
        entrance.push(animation);
        return animation.finished.finally(()=>running.delete(animation));
      }
      // Animate existing elements rather than splitting letters or changing layout.
      const options = {duration:1150,easing:'cubic-bezier(.22,.8,.22,1)',fill:'backwards'};
      const cancel = () => entrance.forEach(animation=>animation.cancel());
      const interrupts = ['wheel','touchmove','pointerdown','keydown','brand:visit'];
      interrupts.forEach(type=>window.addEventListener(type,cancel,{once:true,passive:true}));
      try {
        const jobs = [];
        if (hero !== heading) jobs.push(play(hero,[
          {transform:'translateY(70px) scale(.92)',opacity:.4,borderRadius:'16px'},
          {transform:'translateY(0) scale(.96)',opacity:1,borderRadius:'8px',offset:.45},
          {transform:'none',opacity:1,borderRadius:getComputedStyle(hero).borderRadius}
        ],{...options,id:'page-hero-entrance'}));
        jobs.push(play(heading,[
          {clipPath:'inset(100% 0 -10% 0)',translate:'0 36px',opacity:.3},
          {clipPath:'inset(-10% -2% -10% -2%)',translate:'0 0',opacity:1}
        ],{id:'hero-focus',duration:1050,delay:180,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'}));
        const companions = hero.querySelectorAll('.concept-kicker,.concept-deck,.concept-actions,.interior-hero p,.wise-hero p');
        companions.forEach((el,i)=>jobs.push(play(el,[
          {opacity:0,translate:'0 18px'}, {opacity:1,translate:'0 0'}
        ],{...options,id:'hero-support',duration:750,delay:220+i*90})));
        await Promise.all(jobs);
      } catch (error) {
        if (error.name !== 'AbortError') throw error;
      } finally {
        interrupts.forEach(type=>window.removeEventListener(type,cancel));
        if (heading.isConnected && !reducedMotion.matches) {
          heading.style.setProperty('--hero-shimmer-ink',getComputedStyle(heading).color);
          heading.classList.add('hero-resting-shimmer');
          shimmerObserver.observe(heading);
        }
      }
    }

    const labels = new Set();
    const visibleLabels = new Set();
    const playedLabels = new WeakSet();
    let heroTitle, heroPlayed;
    function motionVisible() {
      return !reducedMotion.matches && !document.hidden && !window.frameElement?.inert &&
        !document.querySelector('main')?.closest('[inert]') && !document.querySelector('.workspace-intro');
    }
    function syncTextMotion() {
      root.classList.toggle('hero-motion-paused',document.hidden || !!window.frameElement?.inert);
      const active = motionVisible();
      if (active && heroTitle && !heroPlayed) {
        heroPlayed = true;
        revealHero(heroTitle);
      }
      if (!active) return;
      for (const label of visibleLabels) {
        if (playedLabels.has(label) || label.closest('[data-page-arrival]')) continue;
        playedLabels.add(label);
        const animation = label.animate([{opacity:.65,translate:'0 6px'},{opacity:1,translate:'0 0'}],
          {id:'section-title',duration:620,easing:'ease-out'});
        running.add(animation);
        animation.finished.then(()=>running.delete(animation),()=>running.delete(animation));
      }
    }
    const labelObserver = new IntersectionObserver(entries=>{
      for (const entry of entries) {
        if (!labels.has(entry.target)) continue;
        if (entry.isIntersecting && entry.intersectionRatio >= .12) visibleLabels.add(entry.target);
        else visibleLabels.delete(entry.target);
      }
      syncTextMotion();
    },{threshold:[0,.12],rootMargin:'0px 0px -5% 0px'});
    window.addEventListener('workspace:intro-end',syncTextMotion);
    window.addEventListener('brand:visibility',syncTextMotion);
    document.addEventListener('visibilitychange',syncTextMotion);
    reducedMotion.addEventListener('change',syncTextMotion);

    const priceObserver = new IntersectionObserver(entries=>{
      for (const entry of entries) {
        if (entry.intersectionRatio < .5) continue;
        const price = entry.target;
        priceObserver.unobserve(price);
        if (seen.has(price)) continue;
        seen.add(price);
        if (!reducedMotion.matches) rollPrice(price);
      }
    },{threshold:.5});

    function rollPrice(price, arrivalDelay = 0) {
      if(price.closest('main.ceo-home-flow .ceo-premium-workspace')) return;
      const reels = document.createElement('span');
      reels.className = 'price-reels';
      reels.setAttribute('aria-hidden','true');
      const animations = [];
      for (const character of price.textContent) {
        const strip = document.createElement('span');
        reels.append(strip);
        if (!/[0-9]/.test(character)) {
          strip.textContent = character;
          continue;
        }
        // Seven consecutive digits end at the published price, even for a trailing zero.
        strip.textContent = Array.from({length:7},(_,i)=>(Number(character)+4+i)%10).join('\n');
        const animation = strip.animate(
          [{transform:'translateY(0)'},{transform:'translateY(calc(-100% + 1.15em))'}],
          {id:'workspace-price-roll',duration:620,delay:arrivalDelay+animations.length*60,easing:motionEase,fill:'both'}
        );
        running.add(animation);
        animations.push(animation);
      }
      price.append(reels);
      Promise.allSettled(animations.map(animation=>animation.finished)).then(()=>{
        reels.remove();
        for (const animation of animations) {
          running.delete(animation);
          animation.cancel();
        }
      });
    }

    const reveal = new IntersectionObserver(entries=>{
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const target = entry.target;
        const slide = target.matches('.ceo-premium-workspace .swiper-slide');
        const premium = slide || target.matches(wiseCard) || target.matches('.plan-grid > article');
        if (premium && entry.intersectionRatio < (slide ? .35 : .12)) continue;
        const el = slide ? target.querySelector(':scope > a.group') : target;
        reveal.unobserve(target);
        if (!el) continue;
        if (premium) el.removeAttribute('data-price-enter');
        seen.add(el);
        if (el.hasAttribute('data-section-edge')) {
          el.dataset.sectionEdge = 'drawn';
          continue;
        }
        if (!el.isConnected || !el.parentElement || reducedMotion.matches || el.contains(document.activeElement) || el.closest('[data-page-arrival]')) continue;
        const panel = el.hasAttribute('data-workspace-panel');
        const index = panel ? Array.prototype.indexOf.call(target.parentElement.children,target) : 0;
        const delay = slide ? (index===1 || index===2 ? 70 : 0) : Math.min(index,3)*70;
        const price = slide && el.querySelector('.workspace-price');
        if (price && !seen.has(price)) {
          seen.add(price);
          rollPrice(price,delay+160);
        }
        const frames = premium
          ? [{opacity:.08,transform:'var(--card-arrival)'},{opacity:1,transform:'none'}]
          : panel
          ? [{opacity:.38,translate:'0 32px',scale:'.968',rotate:index%2 ? '.7deg' : '-.7deg'},
             {opacity:1,translate:'0 0',scale:'1',rotate:'0deg'}]
          : [{opacity:.62,translate:'0 9px'},{opacity:1,translate:'0 0'}];
        const animation = el.animate(frames,{duration:premium ? 820 : panel ? 680 : 420,delay,easing:motionEase,fill:'backwards'});
        animation.id = panel ? 'workspace-card' : 'workspace-reveal';
        running.add(animation);
        animation.finished.then(()=>running.delete(animation),()=>running.delete(animation));
      }
    },{threshold:[.08,.12,.35]});
    function observeCard(el) {
      el.setAttribute('data-workspace-panel','');
      if (seen.has(el)) return;
      if (el.matches(premiumCard)) {
        // Observe the stationary slide so the card's own movement cannot delay its entry.
        el.setAttribute('data-price-enter','');
        reveal.observe(el.parentElement);
      } else {
        if (el.matches(wiseCard) || el.matches('.plan-grid > article')) el.setAttribute('data-price-enter','');
        reveal.observe(el);
      }
    }
    const titles = 'h1,h2,h3,h4,h5,h6,[role="heading"],.display2';
    function observeTitle(el) {
      if (el.closest(premiumCard+','+wiseCard+',.plan-grid,form,dialog,.ceo-book-tour-popup,footer,.office-atlas,button,a')) return;
      if (el === heroTitle || labels.has(el) || el.closest('[data-focus-title],.counter-number,[aria-live],.screen-reader-text,.sr-only')) return;
      // Observe the outer title once when emphasis, links or labels are nested.
      if (el.parentElement?.closest(titles) || !el.textContent.trim()) return;
      if (el.matches('p > strong,p > b') && el.parentElement.textContent.trim() !== el.textContent.trim()) return;
      labels.add(el);
      labelObserver.observe(el);
    }
    const addedTitles = new MutationObserver(records=>{
      let removed = false;
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (node.nodeType !== 1 || node.classList.contains('workspace-motion-word')) continue;
          if (node.matches(titles)) observeTitle(node);
          node.querySelectorAll(titles).forEach(observeTitle);
          if (node.matches(cards)) observeCard(node);
          node.querySelectorAll(cards).forEach(observeCard);
        }
        if (!removed) removed = [...record.removedNodes].some(node=>node.nodeType === 1 && !node.classList.contains('workspace-motion-word'));
      }
      if (removed) {
        for (const el of labels) {
          if (el.isConnected) continue;
          labelObserver.unobserve(el);
          labels.delete(el);
          visibleLabels.delete(el);
        }
        syncTextMotion();
      }
    });
    function watchSections() {
      shimmerObserver.disconnect();
      priceObserver.disconnect();
      reveal.disconnect();
      photoObserver.disconnect();
      nearby.clear();
      labelObserver.disconnect();
      addedTitles.disconnect();
      labels.clear();
      visibleLabels.clear();
      const main = document.querySelector('main');
      const first = main?.firstElementChild;
      const titleSelector = 'h1,.display2,.ceo-office-banner-slider .heading3,h2,h3,h4,h5';
      const title = first?.matches('h1') ? first : first?.querySelector('.swiper-slide-active h1,.swiper-slide-active .heading3') ||
        first?.querySelector(titleSelector) || main?.querySelector('h1,.booking-step-content.active h5');
      if (title !== heroTitle) {
        heroTitle = title;
        heroTitle?.setAttribute('data-focus-title','');
        heroPlayed = false;
      }
      if (heroTitle?.classList.contains('hero-resting-shimmer')) shimmerObserver.observe(heroTitle);
      for (const section of main?.children || []) {
        if (section.matches(borderedSections) && !seen.has(section)) {
          section.dataset.sectionEdge = 'ready';
          reveal.observe(section);
        }
      }
      for (const card of main?.querySelectorAll(wiseCard) || []) {
        card.classList.add('wise-workspace-card');
        const heading = [...card.querySelectorAll('h5:not(:has(*))')].find(el=>/^\s*HKD\s/.test(el.textContent));
        const match = heading?.textContent.match(/^(\s*HKD\s+)([\d,.]+)(\/\S+\s*)$/);
        if (!match) continue;
        const amount = document.createElement('span');
        amount.className = 'workspace-price';
        amount.dataset.amount = amount.textContent = match[2];
        amount.style.setProperty('--price-ink',getComputedStyle(heading).color);
        heading.replaceChildren(match[1],amount,match[3]);
      }
      main?.querySelectorAll(titles).forEach(observeTitle);
      if (main) addedTitles.observe(main,{childList:true,subtree:true});
      syncTextMotion();
      main?.querySelectorAll(cards).forEach(observeCard);
      main?.querySelectorAll('.workspace-price').forEach(price=>{
        if (!seen.has(price) && !price.closest(premiumCard)) priceObserver.observe(price);
      });
      for (const image of document.querySelectorAll(photos)) {
        if (image.closest(excluded) || image.closest(cards) || image.closest('.interior-hero,.concept-contact-banner,.ceo-location-banner,.wise-common-banner,.ceo-service-text-and-image:first-child')) continue;
        image.classList.add('scroll-photograph');
        if (!image.closest(cards) && image.matches('.blog-content img,img[class*="aspect-"],.article__hero,.wp-post-image')) {
          image.classList.add('framed-photograph');
        }
        photoObserver.observe(image);
      }
      for (const el of document.querySelectorAll(text)) {
        if (seen.has(el) || el === heroTitle || heroTitle?.contains(el) || el.closest(titles) || el.closest(excluded)) continue;
        if (el.parentElement.closest(cards+',a,button')) continue;
        if (el.tagName === 'P' && (el.closest('h1,h2,h3,h4,h5,label') || el.textContent.trim().length < 18)) continue;
        reveal.observe(el);
      }
    }
    reducedMotion.addEventListener('change',()=>{
      if (reducedMotion.matches) running.forEach(animation=>animation.cancel());
    });
    watchSections();
    if (!root.dataset.siteRoot) document.addEventListener('DOMContentLoaded',watchSections,{once:true});
    window.addEventListener('brand:visit',watchSections);
  }

  // A reading line follows the article text, excluding the footer and related posts.
  let article, readingLine, readingFrame;
  function updateReading() {
    readingFrame = 0;
    if (!article || reducedMotion.matches || document.hidden || article.closest('[inert]') || window.frameElement?.inert) return;
    const rect = article.getBoundingClientRect();
    const read = Math.max(0,Math.min(1,(innerHeight-rect.top)/Math.max(rect.height,1)));
    readingLine.style.transform = 'scaleX('+read+')';
  }
  function queueReading() {
    if (article && !readingFrame && !reducedMotion.matches) readingFrame = requestAnimationFrame(updateReading);
  }
  function mountReading() {
    article = document.querySelector('main .blog-content');
    if (!article) { readingLine?.remove(); readingLine = null; return; }
    if (!readingLine) {
      readingLine = document.createElement('span');
      readingLine.className = 'article-reading-line';
      readingLine.setAttribute('aria-hidden','true');
      document.querySelector('header')?.append(readingLine);
    }
    queueReading();
  }
  mountReading();
  window.addEventListener('scroll',queueReading,{passive:true});
  window.addEventListener('resize',queueReading);
  window.addEventListener('brand:visit',mountReading);
  window.addEventListener('brand:visibility',queueReading);
  document.addEventListener('visibilitychange',queueReading);
  reducedMotion.addEventListener('change',queueReading);

  function detailPath(kind, slug) {
    const name = site === 'workwise' && slug === 'chinachem-tower' ? 'work-wise-hong-kong-2' : slug;
    const path = kind + '/' + name + '.html';
    return pages.some(item => item.path === path) ? path : null;
  }

  const sectionNav = document.querySelector('.concept-section-nav');
  if (sectionNav) {
    const links = [...sectionNav.querySelectorAll('a[href^="#"]')];
    const sections = links.map(link=>document.getElementById(link.hash.slice(1)));
    const header = document.querySelector('header');
    let queued = false;
    function updateSection() {
      queued = false;
      if (!sectionNav.isConnected) return;
      const headerHeight = header?.getBoundingClientRect().height || 0;
      sectionNav.style.setProperty('--header-height',headerHeight+'px');
      const offset = headerHeight+sectionNav.offsetHeight;
      sectionNav.parentElement.style.setProperty('--section-anchor-offset',offset+'px');
      const top = offset+12;
      let active = 0;
      sections.forEach((section,i)=>{
        if (section && section.getBoundingClientRect().top<=top) active = i;
      });
      links.forEach((link,i)=>{
        if (i===active) link.setAttribute('aria-current','location');
        else link.removeAttribute('aria-current');
      });
      const link = links[active];
      if (link && sectionNav.scrollWidth>sectionNav.clientWidth) {
        const box = link.getBoundingClientRect();
        const bounds = sectionNav.getBoundingClientRect();
        if (box.right>bounds.right || box.left<bounds.left) sectionNav.scrollLeft += box.left-bounds.left-12;
      }
    }
    function scheduleSection() {
      if (!queued && sectionNav.isConnected) { queued = true; requestAnimationFrame(updateSection); }
    }
    window.addEventListener('scroll',scheduleSection,{passive:true});
    window.addEventListener('resize',scheduleSection);
    window.addEventListener('brand:visit',scheduleSection);
    updateSection();
  }

  // Older bookmarks retain the existing renderer when the source page wasn't captured.
  if (!root.dataset.siteRoot) {
    const kinds = { 'post.html': params.get('type') === 'blog' ? 'blog' : 'news',
      'blog-post.html': 'blog', 'location.html': 'location', 'career.html': 'career' };
    const path = detailPath(kinds[page], params.get('slug'));
    if (path) location.replace(local(path) + location.hash);
    return;
  }

  function cityUrl(city, service) {
    const key = slugify(city);
    const captured = pages.find(item => item.city === key);
    const url = root.dataset.locale
      ? new URL((site==='workwise'?'/workwise':'')+'/'+root.dataset.locale+'/location-listing/',location.origin)
      : new URL(captured ? captured.path : 'locations.html', base);
    if (key) url.searchParams.set('ceo_loc', key);
    if (service) url.searchParams.set('service', service);
    return url.href;
  }
  const requestedCity = params.get('city') || params.get('ceo_loc');
  if (!root.dataset.routePage && page === 'locations.html' && site === 'ceosuite' && pages.some(item => item.city && item.city === slugify(requestedCity))) {
    location.replace(cityUrl(requestedCity, params.get('service') || params.get('ceo_svc')));
    return;
  }

  function search(form) {
    let results = form.nextElementSibling;
    if (!results?.classList.contains('brand-search-results')) {
      results = document.createElement('div');
      results.className = 'brand-search-results';
      results.setAttribute('aria-live', 'polite');
      form.after(results);
    }
    const term = form.elements.s.value.trim().toLowerCase();
    const found = pages.filter(p => !p.city && term && (p.title + ' ' + p.path).toLowerCase().includes(term));
    results.replaceChildren();
    results.textContent = found.length ? '' : term ? 'No matching pages.' : 'Enter a search term.';
    for (const item of found.slice(0, 25)) {
      const anchor = document.createElement('a');
      anchor.href = local(item.path); anchor.textContent = item.title;
      results.append(anchor);
    }
  }
  document.addEventListener('submit', event => {
    const form = event.target;
    if (form.matches('.search-form,.wp-block-search') && form.elements.s) {
      stop(event); search(form);
    } else if (form.matches('.js-banner-location-filter-form')) {
      stop(event);
      visit(cityUrl(form.elements.ceo_loc.value, new FormData(form).get('ceo_svc')));
    }
  }, true);

  const shopOrder = document.querySelector('.woocommerce-ordering select');
  if (site === 'workwise' && shopOrder) {
    const grid = document.querySelector('main ul.products');
    const products = Array.from(grid.children);
    function orderProducts() {
      const key = shopOrder.value;
      const field = key === 'price-desc' ? 'price' : key;
      const sorted = [...products];
      if (key !== 'menu_order') {
        sorted.sort((a,b)=>(Number(a.dataset[field])-Number(b.dataset[field]))*(key==='price-desc' ? -1 : 1));
      }
      grid.replaceChildren(...sorted);
    }
    if ([...shopOrder.options].some(option=>option.value===params.get('orderby'))) shopOrder.value=params.get('orderby');
    orderProducts();
    shopOrder.addEventListener('change',orderProducts);
    shopOrder.form.addEventListener('submit',event=>{event.preventDefault();orderProducts();});
  }

  function serviceKey(value) {
    try { return slugify(decodeURIComponent(value || '')); } catch { return ''; }
  }
  async function filterLocations() {
    const listing = document.querySelector('.ceo-location-list');
    if (!listing) return;
    if (!listing.querySelector('.directory-toolbar')) {
      const filters = listing.querySelector('.location-left-inner-container > .flex');
      filters.classList.add('directory-toolbar');
      if (document.documentElement.dataset.page?.startsWith('location-listing/') || params.has('ceo_loc')) {
        filters.querySelectorAll('.custom-dropdown').forEach(dropdown => dropdown.remove());
      }
      listing.prepend(filters);
      const mapPanel = listing.querySelector(':scope > .grid > div:nth-child(2)');
      mapPanel.id = 'directory-map';
      const toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'directory-map-toggle';
      toggle.textContent = 'Show map';
      toggle.setAttribute('aria-controls', mapPanel.id);
      toggle.setAttribute('aria-expanded', 'false');
      toggle.addEventListener('click', () => {
        const open = listing.classList.toggle('directory-map-open');
        toggle.setAttribute('aria-expanded', String(open));
        toggle.textContent = open ? 'Hide map' : 'Show map';
        window.dispatchEvent(new Event('resize'));
      });
      filters.append(toggle);
    }
    const service = params.get('service') || params.get('ceo_svc');
    const city = params.get('ceo_loc') || pages.find(item => item.path === 'location-listing/'+page)?.city;
    const stateFilter = params.get('ceo_state');
    const marketFilter = window.CMS_PUBLISHED?.markets?.find(market=>market.code===params.get('ceo_market'));
    const expressions = { 'private-offices': /private/i, 'virtual-offices': /virtual/i, coworking: /cowork|dedicated|day pass/i,
      meetings: /meeting/i, 'meetings-events': /meeting/i };
    const pattern = expressions[serviceKey(service)];
    for (const [name, value, all] of [['location', city, 'All locations'], ['service', service, 'All services']]) {
      const dropdown = listing.querySelector('input[name="'+name+'"]')?.closest('.custom-dropdown');
      const first = dropdown?.querySelector('li[data-slug]');
      if (!first) continue;
      const reset = document.createElement('li');
      reset.dataset.slug = '';
      if (name === 'location') reset.dataset.parentId = '';
      reset.textContent = all;
      if (!dropdown.querySelector('li[data-slug=""]')) first.parentElement.prepend(reset);
      for (const option of dropdown.querySelectorAll('li[data-slug]')) {
        const active = option.getAttribute('aria-disabled') !== 'true' && serviceKey(option.dataset.slug) === serviceKey(value);
        option.classList.toggle('active',active);
        if (active) dropdown.querySelector('.selected-text').textContent = option.textContent.trim();
      }
      dropdown.classList.remove('active');
      dropdown.querySelector('input[name="'+name+'"]').value = value || '';
    }
    window.ceoLocationListSettings.themeUrl = local('../shared/site-assets/prelive.ceosuite.com/wp-content/themes/ceo-suite');
    const {directory} = await import('./location-directory.js');
    const geography = await fetch(local('../shared/data/atlas-geography.json')).then(r=>r.json());
    if (!listing.isConnected) return;
    const state = stateFilter || directory.find(o=>slugify(o.city)===city)?.city;
    const products = [];
    window.ceoLocationProductCache = {};
    for (const checkbox of listing.querySelectorAll('input[data-product-permalink]')) {
      const permalink = new URL(checkbox.dataset.productPermalink,location.href).href;
      const title = checkbox.dataset.productTitle;
      const office = window.CEO_LOCATIONS.find(o => permalink.endsWith('/'+o.slug+'.html') || o.name===title);
      const originalImage = new URL(checkbox.dataset.productImage,location.href).href;
      const entry = directory.find(o=>o.href===permalink || o.name===title);
      const image = entry?.exteriorPhotos?.[0] || originalImage;
      const coords = office?.map?.match(/!2d(-?[\d.]+)!3d(-?[\d.]+)/);
      const product = {title, image, permalink, address:office?.address, phone:office?.phone, lat:entry?.lat ?? coords?.[2], lng:entry?.lon ?? coords?.[1],
        workspace:(office?.prices || []).map(row=>({type:row.service,information:row.price}))};
      window.ceoLocationProductCache[checkbox.dataset.productId] = product;
      const card = checkbox.closest('[class*="2xl:flex-row"]');
      checkbox.closest('.common-checkbox').hidden = true;
      if (!card.dataset.officeCard) {
        card.dataset.officeCard = permalink;
        card.tabIndex = 0;
        card.setAttribute('aria-label', 'Show '+title+' on map');
        card.setAttribute('aria-expanded','false');
        const photo = card.firstElementChild;
        photo.classList.add('listing-photo');
        const img = photo.querySelector('img');
        const photos = [...new Set([...(entry?.exteriorPhotos || []),originalImage])];
        let photoIndex = 0;
        img.src = photos[0]; img.alt = title+' exterior';
        if (photos.length>1) {
          const controls=document.createElement('div');controls.className='listing-photo-controls';
          const count=document.createElement('span');count.textContent='1 / '+photos.length;count.setAttribute('aria-live','polite');
          for (const [step,label] of [[-1,'Previous photo'],[1,'Next photo']]) {
            const button=document.createElement('button');button.type='button';button.textContent=step<0?'‹':'›';
            button.setAttribute('aria-label',label+' of '+title);
            button.onclick=()=>{photoIndex=(photoIndex+step+photos.length)%photos.length;img.src=photos[photoIndex];img.alt=title+(photoIndex===0?' exterior':' office photo');count.textContent=String(photoIndex+1).padStart(2,'0')+' / '+String(photos.length).padStart(2,'0');};
            controls.append(button);
          }
          controls.insertBefore(count,controls.lastChild);photo.append(controls);
        }
        const focus=()=>{
          if (matchMedia('(max-width:1023px)').matches && !listing.classList.contains('directory-map-open')) {
            listing.querySelector('.directory-map-toggle')?.click();
          }
          window.ceoSuiteFocusLocation?.(permalink);
        };
        card.addEventListener('click',e=>{if(!e.target.closest('a,button,input,label'))focus();});
        card.addEventListener('keydown',e=>{if(e.target===card&&(e.key==='Enter'||e.key===' ')){e.preventDefault();focus();}});
        card.querySelector('a[href^="tel:"]')?.parentElement.classList.add('listing-phone');
      }
      const outsideState=stateFilter?office?.city!==stateFilter:city&&entry&&slugify(entry.city)!==city;
      const outsideMarket=marketFilter&&office?.country!==marketFilter.name&&!marketFilter.baselineNames?.includes(office?.country);
      card.hidden = Boolean(outsideState || outsideMarket || (pattern && office && !office.prices.some(price => pattern.test(price.service))));
      if (!card.hidden) products.push(product);
    }
    const titleOrder = new Intl.Collator('en', {numeric:true, sensitivity:'base'});
    const results = listing.querySelector('.js-location-results');
    [...results.querySelectorAll('[data-office-card]')]
      .sort((a,b) => titleOrder.compare(a.querySelector('h6')?.textContent.trim() || '', b.querySelector('h6')?.textContent.trim() || ''))
      .forEach(card => results.append(card));
    products.sort((a,b) => titleOrder.compare(a.title,b.title));
    listing.querySelector('.js-location-showing').textContent = 'Showing '+products.length+' location'+(products.length===1?'':'s');
    window.ceoSuiteUpdateLocationMapProducts?.(products, geography[state]);
  }
  document.addEventListener('DOMContentLoaded',filterLocations);

  async function showHomeOffices() {
    const grid = document.querySelector('.ceo-location-near-you .location-near-you-grid');
    if (!grid) return;
    const source = grid.parentElement.parentElement;
    const {mountHomeCarousel} = await import('./office-carousel.js');
    if (source.isConnected) mountHomeCarousel(source,base,window.CEO_LOCATIONS);
  }
  showHomeOffices();
  window.addEventListener('brand:visit',showHomeOffices);
  document.addEventListener('click', event => {
    const solution = event.target.closest('[data-solution-choice]');
    if (solution) {
      const panel = [...document.querySelectorAll('.service-tab-content')].find(el=>el.dataset.id===solution.dataset.tab);
      if (panel) requestAnimationFrame(()=>panel.scrollIntoView({block:'start'}));
    }
    const city = event.target.closest('.ceo-location-list li[data-parent-id]:not([aria-disabled="true"])');
    if (city) { stop(event); visit(cityUrl(city.dataset.slug, params.get('service') || params.get('ceo_svc'))); return; }
    const service = event.target.closest('.ceo-location-list li[data-slug]:not([data-parent-id])');
    if (service) {
      stop(event);
      const city = params.get('ceo_loc') || pages.find(item => item.path === 'location-listing/'+page)?.city;
      visit(cityUrl(city, service.dataset.slug));
    }
  }, true);

  function styleArticleCards(cards) {
    cards.forEach(card=>{
      card.classList.add('article-card');
      card.removeAttribute('data-premium-spotlight');
      card.querySelectorAll('.premium-spotlight').forEach(el=>el.remove());
      const button=card.querySelector('button');
      if(button){const label=document.createElement('span');label.className='workspace-learn article-read-more';label.textContent='Read More ↗';button.replaceWith(label);}
    });
  }
  function articleDetailDesign() {
    if(site!=='ceosuite')return;
    const detail=document.querySelector('.ceo-blog-detail,.ceo-news-detail');
    if(!detail)return;
    detail.classList.add('article-detail');
    const href=local('../shared/css/article-list.css');
    if(![...document.querySelectorAll('link[rel=stylesheet]')].some(link=>link.href===href)){
      const sheet=document.createElement('link');sheet.rel='stylesheet';sheet.href=href;document.head.append(sheet);
    }
    const cards=[...document.querySelectorAll('.article-detail a:has(h6),.ceo-recent-post a:has(h6)')];
    styleArticleCards(cards);
    cards.forEach(card=>{
      const grid=card.closest('.grid');
      grid?.classList.add('article-grid');
      if(grid&&card.parentElement!==grid)card.parentElement.classList.add('article-card-holder');
    });
    window.dispatchEvent(new Event('articles:updated'));
  }
  articleDetailDesign();
  window.addEventListener('brand:visit',articleDetailDesign);

  function articleList() {
    const form = document.querySelector('main form:has(input[name="blog_search"],input[name="news_search"])');
    if (!form || form.hasAttribute('data-article-ready')) return;
    const wiseNews=site==='workwise'&&root.hasAttribute('data-cms-news');
    const kind = wiseNews||form.querySelector('[name="news_search"]') ? 'news' : 'blog';
    const data = site === 'workwise' ? wiseNews?window.CMS_PUBLISHED?.news:window.WW_BLOGS : kind === 'news' ? window.CEO_NEWS : window.CEO_BLOG;
    const template=document.querySelector('main template[data-cms-article-sample]');
    const card = template?.content.firstElementChild || document.querySelector('main a.group:has(h6)');
    if (!card || !data) return;
    const grid = template?.parentElement || card.parentElement, sample = card.cloneNode(true);
    const oldPager = document.querySelector('main .custom-pagination');
    const pager = document.createElement('nav'); pager.className = 'brand-pagination';
    pager.setAttribute('aria-label','Article pages');
    if (oldPager) {
      const wrapper=oldPager.parentElement;
      if(wrapper.querySelector('img[alt^="pagination-"]'))wrapper.replaceWith(pager);else oldPager.replaceWith(pager);
    } else grid.after(pager);
    let current = 1;
    let scrollFrame=0;
    function scrollArticlesTop(){
      cancelAnimationFrame(scrollFrame);
      const start=window.scrollY, began=performance.now();
      const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?0:700;
      function step(now){const t=duration?Math.min(1,(now-began)/duration):1;window.scrollTo({top:start*(1-t)**3,behavior:'instant'});if(t<1)scrollFrame=requestAnimationFrame(step);}
      scrollFrame=requestAnimationFrame(step);
    }
    form.dataset.articleReady = '';
    const sourceCards = new Map([...grid.querySelectorAll('a.group')].map(a=>[new URL(a.href).pathname.split('/').filter(Boolean).pop().replace(/\.html$/,''),a.cloneNode(true)]));
    const sourceOrder = [...grid.querySelectorAll('a.group')].map(a=>new URL(a.href).pathname.split('/').filter(Boolean).pop().replace(/\.html$/,''));
    const rank = slug => sourceOrder.includes(slug) ? sourceOrder.indexOf(slug) : sourceOrder.length;
    const categoryOptions = [...form.querySelectorAll('[name="selected_category"]')];
    const available = new Set(pages.flatMap(p=>p.categories || []));
    for (const input of categoryOptions) {
      if (!available.has(input.value) && input.value !== 'all') input.closest('label')?.setAttribute('hidden','');
    }
    {
      form.className = site === 'workwise' ? 'ww-article-filters' : 'article-filters';
      const makeSelect = (name, label, options) => {
        const wrap = document.createElement('label'); wrap.className='article-filter';
        const caption=document.createElement('span');caption.textContent=label;
        const select=document.createElement('select');select.name=name;select.setAttribute('aria-label',label);
        options.forEach(([value,text])=>select.add(new Option(text,value)));
        wrap.append(caption,select);return wrap;
      };
      const categories=[['all','All Categories'],...categoryOptions.filter(i=>i.value!=='all'&&!i.closest('label')?.hidden).map(i=>[i.value,i.closest('label').textContent.trim()])];
      const sorts=[...form.querySelectorAll('input[name="'+(wiseNews?'blog':kind)+'_sorting"]')].map(i=>[i.value,i.closest('label').textContent.trim()]);
      const searchWrap=document.createElement('label');searchWrap.className='article-search';
      const caption=document.createElement('span');caption.textContent='Search Articles';
      const field=document.createElement('input');field.type='search';field.name=kind+'_search';field.placeholder='Search by keyword';field.setAttribute('aria-label','Search articles');
      searchWrap.append(caption,field);
      form.replaceChildren(...(site === 'ceosuite' ? [makeSelect('selected_category','Category',categories)] : []),makeSelect(kind+'_sorting','Sort By',sorts),searchWrap);
      const values = new URLSearchParams(location.search);
      for (const field of form.querySelectorAll('input,select')) {
        if (values.has(field.name)) field.value = values.get(field.name);
      }
      const searchButton = document.createElement('button');
      searchButton.type = 'submit'; searchButton.className = 'article-search-submit'; searchButton.textContent = 'Search';
      if (site === 'workwise') searchWrap.append(searchButton);
      grid.classList.add('article-grid');
    }
    function draw() {
      const publishedText=value=>window.SiteLocale?.translate(value||'')||value||'';
      const locale=document.documentElement.dataset.locale;
      const articleText=(post,key,source=key)=>post.translations?.[locale]?.[key]??
        (post.managedFields?.includes(key)?post[source]:publishedText(post[source]));
      const query = new FormData(form);
      const term = String(query.get(kind+'_search') || '').trim().toLowerCase();
      const category = query.get('selected_category');
      const identities=new Set();
      const list = data.filter(post => {
        if(!(post.title+' '+post.excerpt+' '+articleText(post,'title')+' '+articleText(post,'summary','excerpt')).toLowerCase().includes(term)||
          (category&&category!=='all'&&!pages.find(p=>p.path===kind+'/'+post.slug+'.html')?.categories?.includes(category)))return false;
        const identity=window.SiteLocale?.contentIdentity(kind+'/'+post.slug+'.html')||post.slug;
        if(identities.has(identity))return false;
        identities.add(identity);return true;
      });
      const sort = query.get(kind+'_sorting') || 'newest-to-oldest';
      list.sort((a,b) => sort === 'a-to-z' ? articleText(a,'title').localeCompare(articleText(b,'title')) : sort === 'z-to-a' ? articleText(b,'title').localeCompare(articleText(a,'title')) :
        sort === 'oldest-to-newest' ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date) || rank(a.slug)-rank(b.slug));
      const count = Math.ceil(list.length/9);
      current = Math.max(1,Math.min(current,count));
      const cards = list.slice((current-1)*9,current*9).map(post => {
        if (!post.managed&&sourceCards.has(post.slug)) return sourceCards.get(post.slug).cloneNode(true);
        const copy = sample.cloneNode(true);
        copy.href = local(detailPath(kind,post.slug) || (post.managed?kind+'/'+post.slug+'.html':
          (site==='workwise'?'blog-post.html?slug=':'post.html?type='+kind+'&slug=')+encodeURIComponent(post.slug)));
        const img = copy.querySelector('img'); img.removeAttribute('data-lazy-srcset'); img.removeAttribute('srcset');
        img.removeAttribute('data-lazy-src');
        img.src = post.image ? local(post.image) : local(site==='workwise' ? 'img/uploads/sites/2/2026/06/Work-Wise-Blue-1.svg' : '../shared/site-assets/prelive.ceosuite.com/wp-content/uploads/2026/10/Group-11.svg');
        const title=articleText(post,'title');
        img.alt = title;
        if(!post.image){img.style.objectFit='contain';img.style.padding='40px';img.style.background='#f6f1e9';img.style.boxSizing='border-box';}
        copy.querySelector('h6').textContent = title;
        copy.querySelector('p').textContent = post.date.split('-').reverse().join('/');
        const description = copy.querySelector('h6 + div');
        if (description) description.textContent = articleText(post,'summary','excerpt');
        return copy;
      });
      if (site === 'ceosuite') styleArticleCards(cards);
      cards.forEach(card=>card.querySelectorAll('img').forEach(img=>{
        const fallback=()=>{img.removeAttribute('srcset');img.removeAttribute('data-lazy-src');img.removeAttribute('data-lazy-srcset');img.src=local(site==='workwise'?'img/uploads/sites/2/2026/06/Work-Wise-Blue-1.svg':'../shared/site-assets/prelive.ceosuite.com/wp-content/uploads/2026/10/Group-11.svg');Object.assign(img.style,{objectFit:'contain',padding:'40px',background:'#f6f1e9',boxSizing:'border-box'});};
        img.addEventListener('error',fallback,{once:true});
        if(!img.getAttribute('src')||(img.complete&&!img.naturalWidth))fallback();
      }));
      grid.replaceChildren(...cards);
      if (!cards.length) grid.textContent = site === 'workwise' ? 'No matching articles. Try another keyword.' : 'No matching articles. Try another keyword or category.';
      window.dispatchEvent(new Event('articles:updated'));
      pager.replaceChildren();
      if (count < 2) return;
      for (let i=1;i<=count;i++) {
        const button = document.createElement('button');
        button.type='button'; button.textContent=String(i); button.setAttribute('aria-label','Page '+i); if(site==='ceosuite') button.setAttribute('data-ceo-button','');
        if (i===current) button.setAttribute('aria-current','page');
        button.onclick=()=>{ current=i; draw(); scrollArticlesTop(); };
        pager.append(button);
      }
      if (site === 'ceosuite') {
        for (const [delta,label,glyph] of [[-1,'Previous page','‹'],[1,'Next page','›']]) {
          const button=document.createElement('button');button.type='button';button.textContent=glyph;
          button.setAttribute('aria-label',label);button.className='article-page-arrow';
          button.disabled=delta<0?current===1:current===count;
          button.onclick=()=>{current+=delta;draw();scrollArticlesTop();};
          delta<0?pager.prepend(button):pager.append(button);
        }
      }
    }
    function update() {
      current = 1;
      const url = new URL(location.href);
      for (const [key,value] of new FormData(form)) url.searchParams.set(key,value);
      if (site === 'workwise') url.searchParams.delete('selected_category');
      window.BrandNavigation?.replace(url);
      draw();
    }
    form.addEventListener('submit', e=>{stop(e);update();},true);
    form.addEventListener('change', event=>{ if (event.target.tagName === 'SELECT') update(); });
    form.querySelector('input[name="'+kind+'_search"]')?.addEventListener('input',update);
    draw();
    window.addEventListener('official:copy-ready',()=>{if(form.isConnected)draw();},{once:true});
  }
  articleList();
  window.addEventListener('brand:visit',articleList);

  function bookingSteps() {
    const first = document.getElementById('booking-step1');
    const form = document.querySelector('#booking-step3 [data-contact-form]');
    if (!first || !form) return;
    const second = document.getElementById('booking-step2');
    const panels = [first,second,document.getElementById('booking-step3')];
    const date = second.querySelector('[name=date]');
    const start = second.querySelector('[name=time]');
    const end = second.querySelector('[name=endTime]');
    const extra = second.querySelector('[data-extra-dates]');
    const addDate = second.querySelector('[data-add-date]');
    date.min = new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Hong_Kong',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
    let step = 1;
    addDate.addEventListener('click',()=>{
      const row = document.createElement('div');
      const label = document.createElement('label');
      label.className = 'field';
      label.textContent = 'Additional date';
      const input = date.cloneNode();
      input.removeAttribute('name');
      input.value = '';
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.textContent = 'Remove date';
      remove.addEventListener('click',()=>{ row.remove(); refresh(); addDate.focus(); });
      label.append(input);
      row.append(label,remove);
      extra.append(row);
      input.focus();
    });
    function schedule(rate) {
      const duration = second.querySelector('[name=duration]').value;
      const hourly = duration === 'Hourly';
      const multiple = hourly || duration === 'Full Day';
      extra.hidden = addDate.hidden = !multiple;
      for (const el of [start,end]) {
        el.disabled = !hourly;
        el.closest('label').hidden = !hourly;
      }
      const selectedDates = new Set(date.value ? [date.value] : []);
      for (const el of extra.querySelectorAll('input')) {
        el.disabled = !multiple;
        el.setCustomValidity(multiple && selectedDates.has(el.value) ? 'Choose a different date.' : '');
        if (multiple && el.value) selectedDates.add(el.value);
      }
      let dates = [...selectedDates].sort().join(', ');
      if (!multiple && date.value) {
        const from = new Date(date.value+'T00:00:00Z');
        const until = new Date(from);
        if (duration === 'Weekly') {
          from.setUTCDate(from.getUTCDate()-from.getUTCDay());
          until.setTime(from.getTime()+6*86400000);
        } else {
          from.setUTCDate(1);
          until.setUTCMonth(until.getUTCMonth()+1,0);
        }
        const begin = from.toISOString().slice(0,10);
        dates = (begin < date.min ? date.min : begin)+' – '+until.toISOString().slice(0,10);
      }
      const hours = (end.valueAsNumber-start.valueAsNumber)/3600000;
      end.setCustomValidity(hourly && end.value && !(hours>0) ? 'Choose a start time and a later end time.' : '');
      const units = hourly ? hours*selectedDates.size : duration==='Weekly' ? 40 : duration==='Monthly' ? 176 : 8*selectedDates.size;
      const estimate = dates && units>0 && rate ? 'HKD '+(rate*units).toLocaleString('en-HK') : '';
      const timeRange = hourly ? [start.value,end.value].filter(Boolean).join(' – ') : '';
      return {duration,date:date.value,time:hourly ? start.value : '',dates,timeRange,estimate};
    }
    function choose(name, value) {
      const select = form.elements.namedItem(name);
      if (select.tagName==='SELECT' && ![...select.options].some(o=>o.value===value)) select.add(new Option(value,value));
      select.value = value;
    }
    function selected(name) { return first.querySelector('input[name="'+name+'"]:checked')?.value || ''; }
    function refresh() {
      const space = first.querySelector('[name="space-type"]:checked');
      const sku = space?.dataset.sku;
      const offices = [...first.querySelectorAll('[name="location"]')];
      for (const radio of offices) {
        const unavailable = Boolean(sku && radio.dataset.spaces && !JSON.parse(radio.dataset.spaces).includes(sku));
        radio.disabled = unavailable;
        if (unavailable) radio.checked = false;
        for (const label of radio.labels) label.classList.toggle('opacity-40',unavailable);
      }
      const available = offices.find(radio=>!radio.disabled);
      if (available && !selected('location')) available.checked = true;
      const values = {space:selected('space-type'),location:selected('location'),...schedule(Number(space?.dataset.price))};
      const hosted = document.querySelector('[data-hosted-booking]');
      const url = new URL(hosted.href);
      if (space) url.searchParams.set('booking_space',space.id);
      hosted.href = url.href;
      const next = first.querySelector('.booking-step-next-btn');
      next.disabled = !values.space || !values.location;
      next.style.pointerEvents = next.disabled ? 'none' : 'auto';
      next.style.opacity = next.disabled ? '.55' : '1';
      for (const [key, id] of Object.entries({space:'sumSpace',location:'sumLoc',dates:'sumDate',duration:'sumDur',timeRange:'sumTime',estimate:'booking-estimate'})) {
        const cell=document.getElementById(id);
        if (cell) cell.textContent=values[key] || 'Not selected';
      }
      for (const [key,value] of Object.entries(values)) {
        choose(key,value);
        const label = form.elements.namedItem(key).closest('label');
        if (label) label.hidden=true;
      }
      return values;
    }
    for (const name of ['space','location']) {
      const value=params.get(name) || params.get('booking_'+name);
      if (!value) continue;
      const input=[...first.querySelectorAll('input[name="'+(name==='space'?'space-type':'location')+'"]')]
        .find(el=>slugify(el.value).includes(slugify(value)) || slugify(value).includes(slugify(el.value)));
      if (input) input.checked=true;
    }
    function go(target, pointer = false) {
      const values=refresh();
      if (target>1 && (!values.space || !values.location)) { Contact.toast('Choose a space and location.'); return; }
      if (target>2) {
        const invalid = second.querySelector('input:enabled:invalid');
        if (invalid) { if (step!==2) go(2); invalid.reportValidity(); return; }
      }
      panels.forEach((panel,i)=>panel.toggleAttribute('data-step-enter',pointer && step!==target && i+1===target));
      step=target;
      panels.forEach((panel,i)=>{panel.classList.toggle('active',i+1===step);panel.hidden=i+1!==step;});
      document.querySelectorAll('button[data-step]:not(.booking-step-next-btn,.booking-step-prev-btn)').forEach(button=>{
        button.classList.toggle('active',Number(button.dataset.step)===step);
      });
    }
    second.querySelector('[name=date]').required=true;
    first.addEventListener('change',refresh); second.addEventListener('change',refresh);
    first.closest('.workwise-booking-step').addEventListener('click',event=>{
      const button=event.target.closest('button[data-step],[data-wizard-next],[data-wizard-back]');
      if (!button) return;
      stop(event);
      go(button.matches('.booking-step-next-btn,[data-wizard-next]')?step+1:button.hasAttribute('data-wizard-back')?step-1:Number(button.dataset.step), event.detail>0);
    },true);
    go(1);
  }
  bookingSteps();
  installWorkspacePickers();

  function installWorkspacePickers() {
    const popup = document.createElement('div');
    popup.id = 'workspace-options';
    popup.className = 'workspace-options';
    popup.setAttribute('role','listbox');
    popup.hidden = true;
    if (popup.showPopover) popup.setAttribute('popover','manual');
    document.body.append(popup);
    let field, trigger, highlighted, search = '', lastKey = 0, placementFrame = 0;

    function sync(select) {
      const control = select.closest('.workspace-picker');
      if (!control) return;
      control.querySelector('.picker-value').textContent = select.selectedOptions[0]?.label || '';
      control.tabIndex = select.matches(':disabled') ? -1 : 0;
      control.setAttribute('aria-disabled',String(select.matches(':disabled')));
      control.setAttribute('aria-required',String(select.required));
    }
    function mount(select) {
      if (select.multiple || select.size > 1 || select.closest('.workspace-picker,dialog.ceo-chat')) return;
      const label = select.labels?.[0]?.cloneNode(true);
      label?.querySelectorAll('select').forEach(node=>node.remove());
      const control = document.createElement('span');
      control.className = 'workspace-picker';
      control.setAttribute('role','combobox');
      control.setAttribute('aria-label',select.getAttribute('aria-label') || label?.textContent.trim() || select.name);
      control.setAttribute('aria-expanded','false');
      control.setAttribute('aria-controls',popup.id);
      if (select.hasAttribute('aria-labelledby')) control.setAttribute('aria-labelledby',select.getAttribute('aria-labelledby'));
      const value = document.createElement('span');
      value.className = 'picker-value sr-only';
      select.before(control);
      control.append(select,value);
      // Keep the real field as the visible value and form control. The wrapper
      // handles activation so mouse, touch and keyboard all get the same list.
      select.setAttribute('aria-hidden','true');
      select.tabIndex = -1;
      select.addEventListener('focus',()=>control.focus({preventScroll:true}));
      select.addEventListener('invalid',()=>control.setAttribute('aria-invalid','true'));
      select.addEventListener('change',()=>{
        control.removeAttribute('aria-invalid');
        sync(select);
      });
      control.addEventListener('focus',()=>sync(select));
      control.addEventListener('click',event=>{
        event.preventDefault();
        if (select.matches(':disabled')) return;
        control.focus({preventScroll:true});
        if (field === select) close();
        else open(select);
      });
      sync(select);
    }
    let pickerMotion;
    function close() {
      if (!field) return;
      trigger.setAttribute('aria-expanded','false');
      trigger.removeAttribute('aria-activedescendant');
      const animateClose=field.closest('.office-comparison')&&!matchMedia('(prefers-reduced-motion:reduce)').matches;
      pickerMotion?.cancel();
      const hide=()=>{if(popup.hidePopover&&popup.matches(':popover-open'))popup.hidePopover();popup.hidden=true;popup.inert=false;};
      if(animateClose){
        popup.inert=true;
        pickerMotion=popup.animate([{opacity:1,clipPath:'inset(0 0 0)',translate:'0 0'},{opacity:0,clipPath:'inset(0 0 100%)',translate:'0 -8px'}],{duration:180,easing:'ease-in',fill:'forwards'});
        pickerMotion.onfinish=hide;
      }else hide();
      cancelAnimationFrame(placementFrame);
      field = trigger = null;
      search = '';
    }
    function position() {
      if (!field) return;
      if (!trigger.isConnected || !trigger.getClientRects().length) return close();
      const rect = trigger.getBoundingClientRect();
      const viewport = window.visualViewport;
      const bottom = viewport ? viewport.offsetTop + viewport.height : innerHeight;
      const right = viewport ? viewport.offsetLeft + viewport.width : innerWidth;
      const width = Math.min(Math.max(rect.width,185),right - (viewport?.offsetLeft || 0) - 16);
      if (rect.bottom <= (viewport?.offsetTop || 0) || rect.bottom >= bottom) return close();
      const bounds = {
        left:Math.max(viewport?.offsetLeft || 0,Math.min(rect.left,right-width-8)),
        top:rect.bottom+4,width,maxHeight:Math.max(0,Math.min(296,bottom-rect.bottom-12))
      };
      for (const [property,value] of Object.entries(bounds)) {
        const pixels = value+'px';
        if (popup.style[property] !== pixels) popup.style[property] = pixels;
      }
      // Scroll reveals and late-loading photos can move the field without a
      // scroll or resize event. Follow the anchor only while its list is open.
      placementFrame = requestAnimationFrame(position);
    }
    function roomBelow(anchor) {
      const viewport = window.visualViewport;
      const bottom = viewport ? viewport.offsetTop + viewport.height : innerHeight;
      if (bottom-anchor.getBoundingClientRect().bottom < 150) anchor.scrollIntoView({block:'center',behavior:'instant'});
      return Math.max(0,bottom-anchor.getBoundingClientRect().bottom-12);
    }
    // Keep the original searchable filters and dial-code widget, including their
    // own selection handlers. Give them room below the field like the form lists.
    function prepareExisting(event) {
      // These phone widgets sit inside labels. A country click otherwise also
      // activates the label's first button and immediately reopens the list.
      if (event.type === 'click' && event.target.closest?.('label .iti__country')) event.preventDefault();
      const anchor = event.target.closest?.('.custom-dropdown .selected-text,.iti__selected-country');
      if (!anchor) return;
      const container = anchor.closest('.custom-dropdown,.iti');
      container.style.setProperty('--picker-room',roomBelow(container)+'px');
    }
    document.addEventListener('click',prepareExisting,true);
    document.addEventListener('keydown',event=>{
      if (['Enter',' ','ArrowDown'].includes(event.key)) prepareExisting(event);
    },true);
    function highlight(row) {
      if (!row) return;
      highlighted?.classList.remove('is-highlighted');
      highlighted = row;
      row.classList.add('is-highlighted');
      trigger.setAttribute('aria-activedescendant',row.id);
      if (row.offsetTop < popup.scrollTop) popup.scrollTop = row.offsetTop;
      else if (row.offsetTop+row.offsetHeight > popup.scrollTop+popup.clientHeight) {
        popup.scrollTop = row.offsetTop+row.offsetHeight-popup.clientHeight;
      }
    }
    function render() {
      popup.replaceChildren();
      highlighted = null;
      for (const option of field.options) {
        if (option.hidden) continue;
        const row = document.createElement('div');
        row.id = 'workspace-option-'+option.index;
        row.dataset.index = option.index;
        row.setAttribute('role','option');
        row.setAttribute('aria-selected',String(option.selected));
        if (option.matches(':disabled')) row.setAttribute('aria-disabled','true');
        row.textContent = option.label;
        popup.append(row);
      }
      highlight(popup.querySelector('[aria-selected="true"]:not([aria-disabled])') || popup.querySelector('[role="option"]:not([aria-disabled])'));
    }
    function open(select) {
      close();
      pickerMotion?.cancel();popup.inert=false;
      field = select;
      popup.toggleAttribute('data-comparison-picker',Boolean(select.closest('.office-comparison')));
      trigger = select.parentElement;
      roomBelow(trigger);
      trigger.setAttribute('aria-expanded','true');
      popup.setAttribute('aria-label',trigger.getAttribute('aria-label'));
      popup.hidden = false;
      if (popup.showPopover) popup.showPopover();
      position();
      if (field) render();
      if(select.closest('.office-comparison')&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
        pickerMotion=popup.animate([{opacity:0,clipPath:'inset(0 0 100%)',translate:'0 -8px'},{opacity:1,clipPath:'inset(0 0 0)',translate:'0 0'}],{duration:320,easing:'cubic-bezier(.22,1,.36,1)'});
      }
    }
    function choose(row) {
      if (!field || !row || row.hasAttribute('aria-disabled')) return;
      const select = field;
      const index = Number(row.dataset.index);
      close();
      if (select.selectedIndex === index) return;
      select.selectedIndex = index;
      select.dispatchEvent(new Event('input',{bubbles:true}));
      select.dispatchEvent(new Event('change',{bubbles:true}));
    }
    popup.addEventListener('mousedown',event=>event.preventDefault());
    popup.addEventListener('click',event=>choose(event.target.closest('[role="option"]')));
    document.addEventListener('pointerdown',event=>{
      if (field && !trigger.contains(event.target) && !popup.contains(event.target)) close();
    },true);
    document.addEventListener('focusin',event=>{ if (field && !trigger.contains(event.target)) close(); });
    document.addEventListener('keydown',event=>{
      const control = event.target.closest('.workspace-picker');
      if (!control || event.ctrlKey || event.metaKey || control.querySelector('select').matches(':disabled')) return;
      const key = event.key;
      if (key === 'Tab') return close();
      if (key === 'Escape' && field) {event.preventDefault();event.stopPropagation();return close();}
      const typing = key.length === 1 && key !== ' ' && !event.altKey;
      if (!typing && !['Enter',' ','ArrowDown','ArrowUp','Home','End'].includes(key)) return;
      event.preventDefault();
      const wasOpen = field === control.querySelector('select');
      if (!wasOpen) open(control.querySelector('select'));
      if (!field) return;
      const rows = [...popup.querySelectorAll('[role="option"]:not([aria-disabled])')];
      if (key === 'Enter' || key === ' ') {if (wasOpen) choose(highlighted);return;}
      if (typing) {
        const now = performance.now();
        search = (now-lastKey < 700 ? search : '') + key.toLocaleLowerCase();
        lastKey = now;
        return highlight(rows.find(row=>row.textContent.trim().toLocaleLowerCase().startsWith(search)));
      }
      const index = rows.indexOf(highlighted);
      if (key === 'Home') highlight(rows[0]);
      else if (key === 'End') highlight(rows.at(-1));
      else if (wasOpen) highlight(rows[Math.max(0,Math.min(rows.length-1,index+(key==='ArrowDown' ? 1 : -1)))]);
    });
    window.addEventListener('brand:visit',close);
    window.addEventListener('brand:visibility',close);
    window.addEventListener('pagehide',close);
    document.addEventListener('reset',event=>requestAnimationFrame(()=>{
      for (const select of event.target.querySelectorAll('.workspace-picker > select')) {
        select.parentElement.removeAttribute('aria-invalid');
        sync(select);
      }
    }));
    document.querySelectorAll('select').forEach(mount);
    new MutationObserver(records=>{
      const changed = new Set();
      for (const record of records) {
        if (record.target.closest?.('select')) changed.add(record.target.closest('select'));
        for (const node of record.addedNodes) {
          if (node.nodeType !== 1 || node.matches('.workspace-motion-word')) continue;
          if (node.matches('select')) mount(node);
          else node.querySelectorAll('select').forEach(mount);
        }
      }
      for (const select of changed) {sync(select);if (select === field) render();}
      if (field && !field.isConnected) close();
    }).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['disabled','required','selected']});
  }
  window.addEventListener('brand:visit', event => {
    params = new URLSearchParams(location.search);
    page = (root.dataset.routePage || location.pathname).split('/').pop();
    filterLocations();
    if (!event.detail.restoring) bookingSteps();
  });
  if (site === 'ceosuite') {
    import('./ceo-buttons.js');
    import('./architectural-glass.js');
  }
  window.addEventListener('popstate', () => {
    params = new URLSearchParams(location.search);
  });
})();
