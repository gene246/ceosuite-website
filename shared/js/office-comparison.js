import {directory,countryGroups} from './location-directory.js';

const sheet=new URL('../css/office-comparison.css',import.meta.url);
if(!document.querySelector(`link[href="${sheet.href}"]`)){const link=document.createElement('link');link.rel='stylesheet';link.href=sheet;document.head.append(link);}
const el=(tag,parent,text,cls)=>{const node=document.createElement(tag);if(text)node.textContent=text;if(cls)node.className=cls;parent.append(node);return node;};

function mount() {
  const main=document.querySelector('main.plan-comparison');
  if(!main||main.querySelector('.office-comparison'))return;
  const old=main.querySelector('.plan-grid');if(!old)return;
  main.querySelector('h1').textContent='Compare Offices';
  main.querySelector(':scope > p').textContent='Choose your countries and offices to compare locations, services and facilities.';
  const root=document.createElement('section');root.className='office-comparison';root.setAttribute('aria-label','Compare Offices');old.replaceWith(root);
  const groups=countryGroups();
  const selected=[directory[0],directory[1],directory[2]];
  const controls=el('div',root,'','oc-row oc-controls');
  const details=el('div',root,'','oc-details');details.setAttribute('aria-live','polite');
  for(let i=0;i<3;i++) {
    const slot=el('div',controls,'','oc-slot');
    const label=el('label',slot,'Country');label.htmlFor='oc-country-'+i;
    const country=el('select',slot);country.id=label.htmlFor;country.setAttribute('aria-label',`Country For Office ${i+1}`);
    for(const group of groups){const option=el('option',country,group.country);option.value=group.country;}
    country.value=selected[i].country;
    const officeLabel=el('label',slot,'State - Office');officeLabel.htmlFor='oc-office-'+i;
    const office=el('select',slot);office.id=officeLabel.htmlFor;office.setAttribute('aria-label',`State And Office ${i+1}`);
    function fill() {
      office.replaceChildren();
      for(const item of directory.filter(o=>o.country===country.value)){
        const option=el('option',office,`${item.city} - ${item.name}`);option.value=item.slug;
      }
      office.value=selected[i].slug;
    }
    country.addEventListener('change',()=>{selected[i]=directory.find(o=>o.country===country.value);fill();render();});
    office.addEventListener('change',()=>{selected[i]=directory.find(o=>o.slug===office.value);render();});
    fill();
  }
  function render() {
    details.replaceChildren();
    const images=el('div',details,'','oc-row oc-images');
    for(const office of selected){const cell=el('div',images);const a=el('a',cell);a.href=office.href;const img=el('img',a);img.src=office.image;img.alt=office.name+' Exterior';img.loading='lazy';if(office.photoCredit&&office.photoCredit!=='CEO SUITE'){const credit=el('a',cell,'Photo: '+office.photoCredit,'atlas-photo-credit');credit.href=office.photoSource;credit.target='_blank';credit.rel='noopener';}}
    const names=el('div',details,'','oc-row oc-names');
    for(const office of selected){const cell=el('div',names);el('p',cell,office.country,'oc-country');el('h2',cell,office.city+' - '+office.name);const link=el('a',cell,'View Office ↗');link.href=office.href;}
    const rows=[['Address',o=>o.address],['Office Hours',o=>o.hours||'Contact Office For Details']];
    const normalize=service=>({'Private Office':'Private Offices','Virtual Office':'Virtual Offices'})[service]||service;
    const serviceNames=[...new Set(directory.flatMap(o=>(o.prices||[]).map(p=>normalize(p.service)).filter(Boolean)))].sort((a,b)=>a.localeCompare(b));
    for(const service of serviceNames)rows.push([service,o=>{const price=o.prices?.find(p=>normalize(p.service)===service);return price?(price.price||'Price On Enquiry')+(price.unit?' '+price.unit:''):'Contact Office For Availability';}]);
    rows.push(['Facilities',o=>o.highlights?.map(h=>h.label).filter(Boolean).join(' · ')||'Contact Office For Details'],['Building',o=>o.buildingInfo?.join(' · ')||'Contact Office For Details']);
    for(const [name,value] of rows){const section=el('section',details,'','oc-category');el('h3',section,name);const row=el('div',section,'','oc-row');for(const office of selected)el('p',row,value(office));}
  }
  render();
}
mount();
window.addEventListener('brand:visit',mount);
