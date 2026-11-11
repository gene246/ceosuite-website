import {mountRegionalStacks} from './regional-stacks.js';
import {cities} from './office-globe-data.js';
import {mountGlobe} from './office-globe.js';

const regions={
  'southeast-asia':[['Singapore','Singapore'],['Malaysia','Kuala Lumpur'],['Indonesia','Jakarta'],['Philippines','Manila'],['Thailand','Bangkok'],['Vietnam','Hanoi','Ho Chi Minh City']],
  'east-asia':[['Hong Kong (SAR, China)','Hong Kong'],['South Korea','Seoul'],['China','Beijing','Shanghai','Hangzhou']]
};
const tourNames=['Centennial Tower','K11 Atelier Victoria Dockside','Lujiazui Finance Plaza'];
const slug=name=>name.toLowerCase().replace(/[^a-z0-9]+/g,'-');
function el(tag,text,parent,cls) {
  const node=document.createElement(tag);
  if(text) node.textContent=text;
  if(cls) node.className=cls;
  parent.append(node);return node;
}
function link(parent,text,href,cls) {const node=el('a',text,parent,cls);node.href=href;return node;}
function photo(parent,src,alt,eager=false) {
  const img=el('img','',parent);img.src=src;img.alt=alt;
  img.loading=eager?'eager':'lazy';img.decoding='async';
}
let cleanup;
function renderRegion() {
  const main=document.querySelector('main.regional-flow');
  if(!main) {cleanup?.();cleanup=null;return;}
  if(main.dataset.regionalReady) return;
  const groups=regions[document.documentElement.dataset.region];
  if(!groups) return;
  cleanup?.();main.dataset.regionalReady='true';
  const byName=new Map((window.CEO_LOCATIONS||[]).map(o=>[o.name,o]));
  const names=groups.flatMap(([, ...names])=>names);
  const directory=main.querySelector('#regional-directory'),nav=main.querySelector('.regional-city-nav');
  directory.replaceChildren();nav.replaceChildren();el('span','Jump to a City',nav);
  names.forEach(name=>link(nav,name,'#city-'+slug(name)));
  const title=main.querySelector('h1').textContent,photos=main.querySelector('.regional-hero-photos');
  const heroNames=title==='East Asia'?['K11 Atelier Victoria Dockside','Lujiazui Finance Plaza','Parnas Tower']:['Centennial Tower','One Pacific Place','Athenee Tower'];
  photos.replaceChildren();
  heroNames.forEach((name,i)=>{const office=byName.get(name);if(office) photo(photos,office.cover,name,i===0);});
  for(const [country,...cityNames] of groups) {
    const section=el('section','',directory,'regional-country'),heading=el('header','',section,'regional-country-heading');
    section.setAttribute('aria-labelledby','country-'+slug(country));
    el('p',title,heading,'flow-eyebrow');el('h2',country,heading).id='country-'+slug(country);
    for(const name of cityNames) {
      const city=cities.find(c=>c.name===name),group=el('div','',section,'regional-city');
      group.id='city-'+slug(name);
      const label=el('div','',group,'regional-city-heading');
      if(name!==country) el('h3',name,label);
      el('p',city.offices.length+' '+(city.offices.length===1?'Office':'Offices'),label);
      const brandGroups=[city.offices.filter(o=>!o.href.includes('../workwise/')),city.offices.filter(o=>o.href.includes('../workwise/'))];
      for(const [brandIndex,offices] of brandGroups.entries()) {
        if(!offices.length) continue;
        if(brandIndex) {
          const brand=el('div','',group,'regional-brand-heading');
          el('h4','Work Wise',brand);link(brand,'Explore Our Hong Kong Brand ↗','../workwise/','flow-wise-link');
        }
        const cards=el('div','',group,'regional-cards'+(offices.length===1?' regional-single':''));
        for(const office of offices) {
          const data=byName.get(office.name)||office,card=el('article','',cards);
          card.id='office-'+slug(office.name);card.tabIndex=-1;card.dataset.officeName=office.name;
          if(brandIndex) card.classList.add('regional-wise');
          const imageLink=link(card,'',office.href,'regional-card-photo');
          imageLink.setAttribute('aria-label','View '+office.name);photo(imageLink,data.cover||office.image,office.name);
          const copy=el('div','',card,'regional-card-copy');
          el('p',(brandIndex?'Work Wise':'CEO SUITE')+' · '+name,copy,'flow-eyebrow');el('h4',office.name,copy);
          if(data.headline && data.headline!==office.name) el('p',data.headline,copy,'regional-description');
          el('p',office.address,copy,'regional-address');
          if(data.phone) link(copy,data.phone,'tel:'+data.phone.replace(/[^+0-9]/g,''),'regional-phone');
          if(data.highlights?.length) {
            const amenities=el('ul','',copy,'regional-amenities');
            data.highlights.slice(0,3).forEach(item=>el('li',item.label,amenities));
          }
          const actions=el('div','',copy,'regional-card-actions');
          link(actions,'View Office ↗',office.href,'flow-button');
          if(tourNames.includes(office.name)) link(actions,'Take a 3D Tour ↗',office.href+'#virtual-tour','regional-tour-link');
          link(actions,'Enquire Now',(brandIndex?'../workwise/get-in-touch.html':'contact-us.html')+'?location='+encodeURIComponent(data.slug||slug(office.name)));
        }
      }
    }
  }
  const removeStacks=mountRegionalStacks(directory);
  const firstTour=directory.querySelector('.regional-tour-link');
  if(firstTour) main.querySelector('.regional-tour-shortcut').href=firstTour.href;
  const removeGlobe=mountGlobe(main.querySelector('#regional-globe-anchor'),'ceosuite',new URL(document.documentElement.dataset.siteRoot||'./',location.href),
    {cityNames:names,title:'Our Offices in '+title,cityTarget:name=>'#city-'+slug(name)});
  const motion=matchMedia('(prefers-reduced-motion:reduce)'),animations=new Set();
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries) {
      if(!entry.isIntersecting) continue;
      observer.unobserve(entry.target);if(motion.matches) continue;
      const a=entry.target.animate([{opacity:.45,transform:'translateY(20px)'},{opacity:1,transform:'none'}],{duration:650,easing:'cubic-bezier(.22,.8,.22,1)'});
      animations.add(a);a.finished.then(()=>animations.delete(a),()=>animations.delete(a));
    }
  },{threshold:.08});
  directory.querySelectorAll('.country-presentation').forEach(card=>observer.observe(card));
  const stopMotion=()=>{if(motion.matches) animations.forEach(a=>a.cancel());};
  motion.addEventListener('change',stopMotion);
  cleanup=()=>{removeStacks();removeGlobe();observer.disconnect();animations.forEach(a=>a.cancel());motion.removeEventListener('change',stopMotion);delete main.dataset.regionalReady;};
  if(location.hash) requestAnimationFrame(()=>document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView());
}
renderRegion();
window.addEventListener('brand:visit',renderRegion);
