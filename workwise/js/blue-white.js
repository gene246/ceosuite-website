/* Brand-specific chrome and interactions. Shared enquiry and booking logic stays intact. */
(() => {
  'use strict';
  const root = document.documentElement;
  const moduleBase = new URL('.',document.currentScript.src);
  if (root.dataset.site !== 'workwise') return;
  // This brand arrives directly; stop the inherited luxury intro before WebGL mounts.
  document.querySelector('.workspace-intro')?.remove();
  window.dispatchEvent(new Event('workspace:intro-end'));
  const base = new URL(root.dataset.siteRoot || './', location.href);
  const local = path => new URL(path, base).href;
  const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const link = (path, label, className = '') => `<a href="${local(path)}"${className ? ` class="${className}"` : ''}>${label}</a>`;
  const logo = `<img src="${local('img/uploads/sites/2/2026/06/Work-Wise-Blue-1.svg')}" alt="Work Wise by CEO SUITE" width="96" height="58">`;
  const header = document.querySelector('header') || document.getElementById('ww-header');
  if (header) {
    header.outerHTML = `<header class="ww-header"><div class="ww-wrap ww-header-inner">
      ${link('index.html', logo, 'ww-logo')}
      <button class="ww-menu-toggle" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="ww-navigation">☰</button>
      <nav class="ww-nav" id="ww-navigation" aria-label="Main navigation">
        <details><summary>Our spaces</summary><div class="ww-nav-panel">${link('spaces.html','Explore all spaces')}${link('coworking.html','Coworking')}${link('private-offices.html','Private offices')}${link('meeting-room.html','Meeting rooms')}${link('virtual-office.html','Virtual offices')}</div></details>
        <details><summary>Locations</summary><div class="ww-nav-panel">${link('locations.html','Explore Hong Kong')}${link('location/nan-fung-tower.html','Nan Fung Tower')}${link('location/work-wise-hong-kong-2.html','Chinachem Tower')}</div></details>
        <details><summary>Good to know</summary><div class="ww-nav-panel">${link('why-choose-us.html','Why Work Wise?')}${link('blogs.html','Stories & ideas')}${link('faqs.html','FAQs')}${link('property-owner.html','Partner with us')}</div></details>
        ${link('get-in-touch.html','Get in touch')}${link('book-a-tour.html','Come take a look <span class="ww-arrow" aria-hidden="true">↗</span>','ww-button')}
      </nav></div></header>`;
  }
  import(new URL('../../shared/js/regional-navigation.js',moduleBase));
  import(new URL('hero-scroll.js',moduleBase)).then(({mountHeroScroll})=>{
    mountHeroScroll();
    window.addEventListener('brand:visit',mountHeroScroll);
  });
  const footer = document.querySelector('footer') || document.getElementById('ww-footer');
  if (footer) {
    footer.outerHTML = `<footer class="ww-footer"><div class="ww-wrap">
      <div class="ww-footer-grid">
      <div><h2>Find your space</h2><nav aria-label="Workspace links">${link('coworking.html','Coworking')}${link('private-offices.html','Private offices')}${link('meeting-room.html','Meeting rooms')}${link('virtual-office.html','Virtual offices')}${link('booking.html','Book a workspace')}</nav></div>
      <div><h2>Get to know us</h2><nav aria-label="About Work Wise">${link('why-choose-us.html','Why Work Wise?')}${link('locations.html','Our locations')}${link('blogs.html','Stories & ideas')}${link('faqs.html','FAQs')}${link('property-owner.html','Partner with us')}</nav></div>
      <div><h2>Come say hello</h2><nav aria-label="Contact Work Wise">${link('book-a-tour.html','Book a tour')}${link('get-in-touch.html','Get in touch')}<a href="tel:+85267953268">+852 6795 3268</a><a href="https://www.instagram.com/ceosuite/" target="_blank" rel="noopener noreferrer">Instagram <span class="ui-diagonal-arrow" aria-hidden="true"></span></a><a href="https://www.linkedin.com/company/ceo-suite" target="_blank" rel="noopener noreferrer">LinkedIn <span class="ui-diagonal-arrow" aria-hidden="true"></span></a></nav></div></div>
      <div class="ww-footer-bottom"><span>© ${new Date().getFullYear()} Work Wise by CEO SUITE</span><div>${link('privacy-policy.html','Privacy policy')}${link('terms-of-use.html','Terms of use')}</div></div>
    </div></footer>`;
  }
  import(new URL('wordmark.js',moduleBase)).then(({mountWordmark})=>{
    mountWordmark(document.querySelector('.ww-footer'));
    const mountHero=()=>mountWordmark(document.querySelector('.ww-hero-wordmark'),{hero:true});
    mountHero();
    window.addEventListener('brand:visit',mountHero);
  });

  function mountSpaceDirectory() {
    const source=document.querySelector('.wise-space-listing');
    if(!source || !window.WW_SPACES)return;
    const enquiryLinks=[...(source.querySelector('.grid')?.children || [])].map(card=>card.querySelector('a[href*="get-in-touch"]')?.href);
    const rows=[
      ['coworking','For your own rhythm','A fresh scene, a proper desk, and a productive day on your terms.',['Freelancers','Remote work','Flexible days'],'coworking.webp'],
      ['private-offices','Room to make it yours','A furnished office for your team. Close the door and get into your flow.',['Growing teams','Daily focus','Your own base'],'private-office.webp'],
      ['meeting-room','Good ideas happen together','Bring everyone together for your next pitch, plan, or big conversation.',['Client meetings','Team sessions','Book by the hour'],'meeting-room.webp'],
      ['virtual-office','Be here. Work anywhere.','A Hong Kong business presence, without a full-time desk.',['Remote businesses','Mail handling','Business address'],'virtual-office.webp']
    ];
    const section=document.createElement('section');section.className='ww-directory';
    section.innerHTML=`<div class="ww-wrap"><div class="ww-directory-heading"><h2>Find your kind<br>of workday.</h2><p>Four ways to work. One less thing to worry about.</p></div><div class="ww-directory-grid">${rows.map(([key,tag,copy,features,photo],index)=>{
      const data=window.WW_SPACES[key];
      return `<article class="ww-directory-card"><a class="ww-directory-image" href="${local(key+'.html')}" aria-label="Explore ${escape(data.title)}"><img src="${local('img/blue-white/'+photo)}" alt="${escape(data.title)} at Work Wise" width="1200" height="800" loading="lazy"><span>${tag}</span><b class="ui-diagonal-arrow" aria-hidden="true"></b></a><div class="ww-directory-copy"><h3>${escape(data.title)}</h3><p>${copy}</p><ul>${features.map(feature=>`<li>${feature}</li>`).join('')}</ul><div class="ww-directory-bottom"><p class="ww-directory-price"><small>Starting from</small><strong>${escape(data.prices[0].value)}</strong></p><div class="ww-directory-actions">${link(key+'.html','Explore <span class="ui-diagonal-arrow" aria-hidden="true"></span>','ww-button')}${link(enquiryLinks[index] || 'get-in-touch.html?type=general&space='+key+'#enquiry','Enquire','ww-directory-enquire')}</div></div></div></article>`;
    }).join('')}</div><p class="ww-directory-note">Rates and availability vary by location and plan. Our team can help you find the right fit.</p></div>`;
    source.replaceWith(section);
  }
  mountSpaceDirectory();
  import(new URL('motion.js',moduleBase)).then(({mountMotion})=>{
    mountMotion();
    window.addEventListener('brand:visit',mountMotion);
  });
  window.addEventListener('brand:visit',mountSpaceDirectory);
  import(new URL('ambient.js',moduleBase)).then(({mountAmbient})=>{
    mountAmbient();
    window.addEventListener('brand:visit',mountAmbient);
  });
  function mountLocationHero(){
    const hero=document.querySelector('main > #workwise-location-detail-banner-slider');
    if(!hero||hero.classList.contains('ww-location-hero'))return;
    const layout=hero.firstElementChild, media=layout?.children[0], copy=layout?.children[1];
    if(!media||!copy)return;
    hero.classList.add('ww-location-hero');
    layout.classList.add('ww-location-hero-layout');
    media.classList.add('ww-location-hero-media');
    copy.classList.add('ww-location-hero-copy');
    const title=copy.querySelector('h2');
    if(title){const h1=document.createElement('h1');h1.className=title.className;h1.textContent=title.textContent;title.replaceWith(h1);}
    const description=copy.querySelector('h1 + div');
    description?.classList.add('ww-location-description');
    description?.querySelectorAll('p').forEach(p=>{if(!p.textContent.trim())p.remove();});
    const contacts=description?.nextElementSibling;
    contacts?.classList.add('ww-location-contacts');
    if(contacts&&!contacts.querySelector('a'))contacts.hidden=true;
    const actions=contacts?.nextElementSibling;
    if(actions){
      actions.classList.add('ww-location-actions');
      const tour=document.createElement('a');tour.href=local('book-a-tour.html');tour.className='ww-button';tour.textContent='Book a tour';
      actions.prepend(tour);
    }
    if(media.querySelectorAll('.swiper-slide').length<2)media.querySelectorAll('button').forEach(button=>{button.hidden=true;});
  }
  mountLocationHero();
  window.addEventListener('brand:visit',mountLocationHero);
  const main = document.querySelector('main');
  if (main) {
    main.id ||= 'main';
    const skip = document.createElement('a');
    skip.className = 'ww-skip'; skip.href = '#' + main.id; skip.textContent = 'Skip to content';
    document.body.prepend(skip);
  }
  const nav = document.querySelector('.ww-nav');
  const menuButton = document.querySelector('.ww-menu-toggle');
  const mobile = matchMedia('(max-width:960px)');
  function closeDisclosures(except) {
    nav?.querySelectorAll('details[open]').forEach(detail => { if (detail !== except) detail.open = false; });
  }
  function setMenu(open, returnFocus = false) {
    nav?.toggleAttribute('data-open', open);
    menuButton?.setAttribute('aria-expanded', String(open));
    menuButton?.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (menuButton) menuButton.textContent = open ? '×' : '☰';
    if (!open) closeDisclosures();
    if (returnFocus) menuButton?.focus();
  }
  menuButton?.addEventListener('click', () => setMenu(!nav.hasAttribute('data-open')));
  const hoverPointer = matchMedia('(hover:hover) and (pointer:fine)');
  nav?.querySelectorAll('details').forEach(detail => {
    const panel = detail.querySelector('.ww-nav-panel');
    let leaveTimer, exitAnimation;
    function cancelExit() {
      clearTimeout(leaveTimer);
      exitAnimation?.cancel();
      exitAnimation = null;
    }
    detail.addEventListener('pointerenter', event => {
      if (mobile.matches || !hoverPointer.matches || event.pointerType === 'touch') return;
      cancelExit();
      closeDisclosures(detail);
      detail.open = true;
    });
    detail.addEventListener('pointerleave', event => {
      if (mobile.matches || !hoverPointer.matches || event.pointerType === 'touch') return;
      cancelExit();
      // Allow the pointer to cross the gap and preserve keyboard use inside the menu.
      leaveTimer = setTimeout(() => {
        if (!detail.open || detail.contains(document.activeElement)) return;
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) { detail.open = false; return; }
        const animation = panel.animate([{clipPath:getComputedStyle(panel).clipPath},{clipPath:'inset(0 -12px 100% -8px)'}],{duration:220,easing:'cubic-bezier(.4,0,.2,1)'});
        exitAnimation = animation;
        animation.finished.then(() => {
          if (exitAnimation !== animation) return;
          detail.open = false;
          exitAnimation = null;
        }).catch(() => {});
      },180);
    });
    detail.addEventListener('focusin', cancelExit);
    detail.addEventListener('toggle', () => {
      if (detail.open) closeDisclosures(detail);
      else cancelExit();
    });
  });
  document.addEventListener('click', event => {
    if (!event.target.closest('.ww-header')) { closeDisclosures(); setMenu(false); }
    else if (event.target.closest('.ww-nav a')) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const open = nav?.querySelector('details[open]');
    if (open) { open.open = false; open.querySelector('summary').focus(); }
    else if (nav?.hasAttribute('data-open')) setMenu(false, true);
  });
  document.addEventListener('focusin', event => {
    if (!event.target.closest('.ww-header')) { closeDisclosures(); setMenu(false); }
  });
  mobile.addEventListener('change', () => setMenu(false));
  // A shared editorial introduction for the Good to know pages.
  function mountEditorialHeader() {
    const main = document.querySelector('main');
    const path = (root.dataset.routePage || location.pathname).split('/').pop();
    const introductions = {
      'blogs.html': ['Blogs', 'Ideas and perspectives on work, business and the spaces we share.'],
      'faqs.html': ['FAQs', 'Practical answers to help you choose your workspace and plan your next move.'],
      'why-choose-us.html': ['Why Work Wise?', ''],
      'property-owner.html': ['Partner with us', '']
    };
    const content = introductions[path];
    if (!main || !content || main.querySelector('.ww-editorial-header')) return;
    const original = main.querySelector(':scope > .wise-common-banner');
    const oldHero = main.querySelector(':scope > .interior-hero');
    const hero = document.createElement('section');
    hero.className = 'ww-editorial-header';
    hero.setAttribute('aria-labelledby','ww-editorial-title');
    const wrap = document.createElement('div'); wrap.className = 'ww-wrap ww-editorial-layout';
    const copy = document.createElement('div'); copy.className = 'ww-editorial-copy';
    const eyebrow = document.createElement('p'); eyebrow.className = 'ww-editorial-eyebrow'; eyebrow.textContent = 'Good to know';
    const title = document.createElement('h1'); title.id = 'ww-editorial-title'; title.textContent = content[0];
    const description = document.createElement('div'); description.className = 'ww-editorial-description';
    if (original) {
      const source = original.querySelector('.display2')?.nextElementSibling;
      if (source) description.append(...source.childNodes);
      description.querySelectorAll('p').forEach(p=>{ if (!p.textContent.trim()) p.remove(); });
    } else {
      const p = document.createElement('p'); p.textContent = content[1]; description.append(p);
    }
    copy.append(eyebrow,title,description); wrap.append(copy);
    const image = original?.querySelector('img');
    if (image) {
      image.className = 'ww-editorial-photo';
      image.alt ||= 'Work Wise workspace in Hong Kong';
      wrap.append(image);
    }
    hero.append(wrap);
    original?.remove(); oldHero?.remove();
    main.prepend(hero);
  }
  mountEditorialHeader();
  window.addEventListener('brand:visit',mountEditorialHeader);

  function markCurrentPage() {
    // Seamless navigation copies the recovered page's header class; retain this brand's chrome.
    const liveHeader = document.querySelector('.ww-nav')?.closest('header');
    if (liveHeader) liveHeader.className = 'ww-header';
    const currentMain = document.querySelector('main');
    if (currentMain && !currentMain.querySelector('h1')) {
      const heading = currentMain.querySelector('[data-focus-title],.display2,h2,h3,h4,h5');
      if (heading) { heading.setAttribute('role','heading'); heading.setAttribute('aria-level','1'); }
    }
    nav?.querySelectorAll('a').forEach(anchor => {
      anchor.removeAttribute('aria-current');
      if (new URL(anchor.href).pathname === location.pathname) anchor.setAttribute('aria-current','page');
    });
  }
  markCurrentPage();
  window.addEventListener('brand:visit', markCurrentPage);

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  // One photo-led reveal per scene; text remains readable before enhancement.
  const photoAnimations = new Set();
  const photoObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      photoObserver.unobserve(entry.target);
      if (motion.matches) return;
      const animation = entry.target.animate(
        [{clipPath:'inset(8% 0 8% 0 round 32px)',transform:'scale(.97)'},{clipPath:'inset(0 round 24px)',transform:'scale(1)'}],
        {duration:750,easing:'cubic-bezier(.2,.7,.2,1)'}
      );
      photoAnimations.add(animation);
      animation.finished.catch(() => {}).finally(() => photoAnimations.delete(animation));
    });
  },{threshold:.2});
  document.querySelectorAll('.ww-location-photo,.ww-community-photo').forEach(photo => photoObserver.observe(photo));
  const tabs = [...document.querySelectorAll('[data-space-tab]')];
  const panel = document.querySelector('#ww-space-panel');
  const descriptions = {
    coworking: { title:'Your desk. Your kind of day.', copy:'A change of scene, a proper desk, and room to get into your flow. Drop in for an hour or make yourself a regular.', label:'For solo days & fresh starts', perks:['Business-grade Wi-Fi','Coffee included','Flexible booking'], image:'coworking.webp' },
    'private-offices': { title:'Big ideas need a little room.', copy:'A furnished, lockable space for you and your team. Settle in, close the door, and make it your own.', label:'For teams finding their rhythm', perks:['Move-in ready','Your own space','24/7 access'], image:'private-office.webp' },
    'meeting-room': { title:'Get everyone on the same page.', copy:'Pitch, plan, or put your heads together. A proper meeting room with the equipment and support to keep things moving.', label:'For your next great conversation', perks:['Book by the hour','Video conferencing','On-site support'], image:'meeting-room.webp' },
    'virtual-office': { title:'Work anywhere. Be here.', copy:'A Hong Kong business address and a team to handle your mail. A professional presence without a full-time office.', label:'For business beyond four walls', perks:['Business address','Mail handling','Dedicated phone number'], image:'virtual-office.webp' }
  };
  let panelAnimation, firstRendered = false;
  const phone = matchMedia('(max-width: 700px)');
  const spaceSection = panel?.closest('section');
  const alternate = panel?.cloneNode(true);
  if (alternate) {
    alternate.id = 'ww-other-space-panel';
    alternate.hidden = true;
    for (const node of [alternate,...alternate.querySelectorAll('*')]) {
      for (const name of node.getAttributeNames()) {
        if (name.startsWith('data-cms-') || name==='contenteditable') node.removeAttribute(name);
      }
    }
    panel.after(alternate);
    tabs.slice(1).forEach(tab=>tab.setAttribute('aria-controls',alternate.id));
  }
  function setupPhoneCarousel(section, gestureTarget, advance, label) {
    if (!section || !gestureTarget) return;
    const controls = document.createElement('div');
    controls.className = 'ww-phone-carousel-controls squeeze-nav';
    for (const delta of [-1,1]) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = delta===1 ? '→' : '←';
      button.setAttribute('aria-label',(delta===1?'Next ':'Previous ')+label);
      if (delta===1) button.dataset.carouselNext = '';
      button.onclick = ()=>advance(delta);
      controls.append(button);
    }
    gestureTarget.before(controls);
    phone.addEventListener('change',sync);
    function sync(){section.toggleAttribute('data-phone-carousel',phone.matches);}
    sync();
    let start;
    const swipeArea = gestureTarget===panel ? section : gestureTarget;
    swipeArea.addEventListener('touchstart',event=>{
      start=event.touches.length===1 ? event.touches[0] : null;
    },{passive:true});
    swipeArea.addEventListener('touchend',event=>{
      if(!start || !phone.matches) return;
      const end=event.changedTouches[0],dx=end.clientX-start.clientX,dy=end.clientY-start.clientY;
      start=null;
      if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy)) advance(dx<0?1:-1);
    },{passive:true});
  }
  function selectSpace(tab, focus = false) {
    const key = tab.dataset.spaceTab;
    const data = window.WW_SPACES?.[key];
    const copy = descriptions[key];
    if (!panel || !data || !copy) return;
    const first = tab===tabs[0];
    const selectedPanel = first ? panel : alternate;
    panel.hidden = !first;
    alternate.hidden = first;
    tabs.forEach(item => { item.setAttribute('aria-selected', String(item === tab)); item.tabIndex = item === tab ? 0 : -1; });
    selectedPanel.setAttribute('aria-labelledby',tab.id);
    if (!first || !firstRendered) {
      const photo = selectedPanel.querySelector('[data-space-image]');
      if (!first) {
        photo.src = local('img/blue-white/' + copy.image);
        photo.alt = data.title + ' at Work Wise';
      }
      for (const [field,value] of [['title',copy.title],['copy',copy.copy],['label',copy.label],['price',data.prices[0].value]]) {
        const element = selectedPanel.querySelector('[data-space-'+field+']');
        if (!element.hasAttribute('data-cms-copy')) element.textContent = value;
      }
      const perks = selectedPanel.querySelector('[data-space-perks]');
      if (!perks.querySelector('[data-cms-copy]')) perks.innerHTML = copy.perks.map(perk => `<li>${escape(perk)}</li>`).join('');
      const cta = selectedPanel.querySelector('[data-space-link]');
      cta.href = local(key + '.html');
      cta.setAttribute('aria-label','Explore '+data.title.toLowerCase());
      if (first) firstRendered = true;
    }
    const status = document.querySelector('[data-space-status]');
    if (status) status.textContent = `${data.title}. Starting from ${data.prices[0].value}.`;
    panelAnimation?.cancel();
    if (!motion.matches) panelAnimation = selectedPanel.animate([{opacity:.35,transform:'translateY(8px)'},{opacity:1,transform:'translateY(0)'}],{duration:320,easing:'cubic-bezier(.2,.7,.2,1)'});
    if (focus) tab.focus();
  }
  tabs.forEach((tab,index) => {
    tab.addEventListener('click', () => selectSpace(tab));
    tab.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = tabs.length - 1;
      if (next !== undefined) { event.preventDefault(); selectSpace(tabs[next], true); }
    });
  });
  if (tabs.length) {
    selectSpace(tabs[0]);
    setupPhoneCarousel(spaceSection,panel,delta=>{
      const selected=tabs.findIndex(tab=>tab.getAttribute('aria-selected')==='true');
      selectSpace(tabs[(selected+delta+tabs.length)%tabs.length]);
    },'workspace');
  }
  const locations = document.querySelector('.ww-home .ww-locations');
  if (locations?.children.length>1) {
    const offices = [...locations.children];
    let active = 0;
    const showOffice = delta=>{
      active=(active+delta+offices.length)%offices.length;
      offices.forEach((office,index)=>office.classList.toggle('ww-location-active',index===active));
    };
    setupPhoneCarousel(locations.parentElement,locations,showOffice,'office');
    showOffice(0);
  }
  function loopRibbon() {
    const ribbon = document.querySelector('.ww-ribbon');
    const track = ribbon?.querySelector('.ww-ribbon-track');
    if (!track || ribbon.querySelector('.ww-ribbon-loop')) return;
    const loop = document.createElement('div');
    loop.className = 'ww-ribbon-loop';
    const repeat = track.cloneNode(true);
    repeat.setAttribute('aria-hidden','true');
    repeat.inert = true;
    for (const node of repeat.querySelectorAll('*')) {
      for (const name of node.getAttributeNames()) if (name.startsWith('data-cms-')) node.removeAttribute(name);
    }
    track.before(loop);
    loop.append(track,repeat);
  }
  window.addEventListener('locale:ready',loopRibbon,{once:true});
  const playground = document.querySelector('.ww-photo-playground');
  const finePointer = matchMedia('(hover:hover) and (pointer:fine)');
  playground?.addEventListener('pointermove', event => {
    if (motion.matches || !finePointer.matches) return;
    const rect = playground.getBoundingClientRect();
    playground.style.setProperty('--tilt-y', ((event.clientX-rect.left)/rect.width-.5)*7 + 'deg');
    playground.style.setProperty('--tilt-x', -((event.clientY-rect.top)/rect.height-.5)*7 + 'deg');
  });
  function resetTilt() { playground?.style.setProperty('--tilt-x','0deg'); playground?.style.setProperty('--tilt-y','0deg'); }
  playground?.addEventListener('pointerleave', resetTilt);
  let frame;
  function paintScroll() {
    frame = null;
    if (!playground || motion.matches || document.hidden) return;
    const rect = playground.getBoundingClientRect();
    if (rect.bottom > 0 && rect.top < innerHeight) playground.style.setProperty('--spin',Math.min(scrollY * .09,100) + 'deg');
  }
  if (playground) window.addEventListener('scroll', () => { if (!frame && !motion.matches) frame = requestAnimationFrame(paintScroll); },{passive:true});
  motion.addEventListener('change', () => {
    resetTilt(); panelAnimation?.cancel();
    photoAnimations.forEach(animation => animation.cancel());
    if (frame) cancelAnimationFrame(frame);
    frame = null;
    playground?.style.setProperty('--spin','0deg');
  });
})();
