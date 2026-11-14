/* One editorial composition for the Office & Services family. Preserve source
   copy and galleries; route enquiry actions to the existing local form. */
const routes = new Set(['office-services.html','serviced-office.html','conference-facilities.html','virtual-offices.html','co-working.html','services.html']);
const sheet = document.createElement('link');
sheet.rel = 'stylesheet';
sheet.href = new URL('../css/service-design.css', import.meta.url);
document.head.append(sheet);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let dispose = () => {};

function mount() {
  dispose();
  const main = document.querySelector('main');
  if (document.documentElement.dataset.site !== 'ceosuite' || !routes.has(location.pathname.split('/').pop()) || !main) return;
  main.classList.add('ceo-services-design');
  let hero = main.querySelector(':scope > .service-editorial-hero');
  if (!hero) {
    hero = main.firstElementChild;
    const overview = hero.matches('.ceo-office-banner-slider');
    const originalTitle = hero.querySelector(overview ? '.heading3 p' : 'h1');
    const subtitle = hero.querySelector('h5');
    const gallery = overview ? hero.querySelector(':scope > .swiper') : hero.querySelector('.swiper')?.parentElement;
    if (!originalTitle || !gallery) return;
    const copy = document.createElement('div');
    copy.className = 'service-hero-copy';
    const eyebrow = document.createElement('p');
    eyebrow.className = 'service-hero-eyebrow';
    eyebrow.textContent = overview ? 'Office & Services' : originalTitle.textContent.trim();
    const title = document.createElement('h1');
    title.textContent = (subtitle || originalTitle).textContent.trim();
    const description = overview ? null : hero.querySelector('h5 + div');
    const action = hero.querySelector('.book-a-tour-button');
    copy.append(eyebrow, title);
    if (description) { description.className = 'service-hero-description'; copy.append(description); }
    if (action) {
      // The imported popup is absent from this local site. Use its existing
      // enquiry route, with normal link behaviour and seamless navigation.
      const link = document.createElement('a');
      link.className = 'service-hero-explore'; link.textContent = action.textContent.trim();
      link.href = new URL('contact-us.html#enquiry', location.href).href;
      copy.append(link);
    }
    else {
      const explore = document.createElement('a');
      explore.href = '#service-collection'; explore.textContent = 'Explore Our Solutions';
      explore.className = 'service-hero-explore'; copy.append(explore);
      main.querySelector('.ceo-office-banner-with-tabs').id = 'service-collection';
    }
    gallery.classList.add('service-hero-media');
    const controls = overview ? [...hero.querySelectorAll(':scope > div:not(.swiper)')] : [];
    if (overview) {
      hero.querySelector('.swiper-button-prev')?.setAttribute('aria-label','Previous Photo');
      hero.querySelector('.swiper-button-next')?.setAttribute('aria-label','Next Photo');
    }
    hero.replaceChildren(copy, gallery, ...controls);
    hero.classList.add('service-editorial-hero');
    const pause = document.createElement('button');
    pause.type = 'button'; pause.className = 'service-motion-toggle';
    pause.textContent = 'Pause Motion'; pause.setAttribute('aria-pressed','false');
    hero.append(pause);
    // The overview retains all three images and manual previous/next controls.
    gallery.querySelectorAll('.swiper').forEach(el => el.swiper?.autoplay?.stop());
    gallery.swiper?.autoplay?.stop();
  }
  for (const heading of main.querySelectorAll('.service-tab-content h1')) {
    const title = document.createElement('h2');
    for (const attribute of heading.attributes) title.setAttribute(attribute.name, attribute.value);
    title.append(...heading.childNodes); heading.replaceWith(title);
  }
  const chapters = [...main.children].filter(el => el !== hero);
  chapters.forEach((section, index) => {
    section.classList.add('service-chapter');
    section.dataset.chapterTone = section.matches('.service-tab-content') ? 'paper' : index % 2 ? 'paper' : 'stone';
  });
  const pause = hero.querySelector('.service-motion-toggle');
  // Imported galleries can initialise after this module on direct loads.
  const freezeGallery = () => {
    hero.querySelectorAll('.swiper').forEach(el => el.swiper?.autoplay?.stop());
    if (hero.matches('.ceo-office-banner-slider')) {
      hero.querySelector('.swiper-button-prev')?.setAttribute('aria-label','Previous Photo');
      hero.querySelector('.swiper-button-next')?.setAttribute('aria-label','Next Photo');
    }
  };
  const galleryObserver = new MutationObserver(freezeGallery);
  galleryObserver.observe(hero.querySelector('.service-hero-media'), {subtree:true,attributes:true,attributeFilter:['class']});
  freezeGallery();
  let inView = false;
  const animations = [...hero.querySelectorAll('.service-hero-media .swiper-slide > img,.service-hero-media .swiper-slide > .relative > img')].map(img =>
    img.animate([{transform:'scale(1.025) translateX(-.4%)'},{transform:'scale(1.07) translateX(.4%)'}], {duration:18000,iterations:Infinity,direction:'alternate',easing:'ease-in-out'}));
  function sync() {
    const playing = inView && !document.hidden && !window.frameElement?.inert && !reduced.matches && pause.getAttribute('aria-pressed') !== 'true';
    animations.forEach(animation => playing ? animation.play() : animation.pause());
    pause.hidden = reduced.matches;
  }
  pause.onclick = () => {
    const paused = pause.getAttribute('aria-pressed') !== 'true';
    pause.setAttribute('aria-pressed', String(paused));
    pause.textContent = paused ? 'Play Motion' : 'Pause Motion'; sync();
  };
  const observer = new IntersectionObserver(entries => { inView = entries[0].isIntersecting; sync(); });
  observer.observe(hero); sync();
  const refreshSeams = event => {
    if (event.target.closest('.office-service-tabs,.office-tabs-mobile-prev,.office-tabs-mobile-next')) requestAnimationFrame(() => window.dispatchEvent(new Event('service:design-ready')));
  };
  main.addEventListener('click',refreshSeams);
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('brand:visibility',sync);
  reduced.addEventListener('change',sync);
  dispose = () => {
    observer.disconnect(); galleryObserver.disconnect(); animations.forEach(animation => animation.cancel());
    main.removeEventListener('click',refreshSeams);
    document.removeEventListener('visibilitychange',sync);
    window.removeEventListener('brand:visibility',sync);
    reduced.removeEventListener('change',sync);
  };
  window.dispatchEvent(new Event('service:design-ready'));
}
sheet.addEventListener('load',mount);
window.addEventListener('brand:visit',mount);
window.addEventListener('pagehide',() => dispose());
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',mount,{once:true}); else mount();
