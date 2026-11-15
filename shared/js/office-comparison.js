import {directory,countryGroups} from './location-directory.js';

const sheet=new URL('../css/office-comparison.css',import.meta.url);
if(!document.querySelector(`link[href="${sheet.href}"]`)){const link=document.createElement('link');link.rel='stylesheet';link.href=sheet;document.head.append(link);}
const el=(tag,parent,text,cls)=>{const node=document.createElement(tag);if(text)node.textContent=text;if(cls)node.className=cls;parent.append(node);return node;};

function mount() {
  const main=document.querySelector('main.plan-comparison');
  if(!main||main.querySelector('.office-comparison'))return;
  const old=main.querySelector('.plan-grid');if(!old)return;
  main.querySelector('h1').textContent='Compare Offices';
  main.querySelector(':scope > p')?.remove();
  const root=document.createElement('section');root.className='office-comparison';root.setAttribute('aria-label','Compare Offices');old.replaceWith(root);
  const groups=countryGroups();
  const selected=[directory[0],directory[1]];
  const add=document.createElement('button');add.className='oc-add';add.type='button';
  add.setAttribute('aria-label','Add office to comparison');
  el('span',add,'+','oc-add-icon').setAttribute('aria-hidden','true');
  const mobile=matchMedia('(max-width:700px)');
  const controls=el('div',root,'','oc-row oc-controls');
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  let changing=false;
  async function changeColumns(removeIndex=null) {
    if(changing)return;
    changing=true;
    const rows=[...root.querySelectorAll('.oc-row')];
    const before=rows.map(row=>[...row.children].filter(n=>n!==add).map(n=>n.getBoundingClientRect()));
    if(removeIndex!==null&&!reduced.matches) {
      await Promise.all(rows.map(row=>row.children[removeIndex]).filter(Boolean).map(node=>node.animate(
        [{opacity:1,translate:'0 0'},{opacity:0,translate:'20px 0'}],
        {duration:180,easing:'ease-in',fill:'forwards'}).finished.catch(()=>{})));
    }
    if(removeIndex===null)selected.push(directory.find(o=>!selected.includes(o))||directory[0]);
    else selected.splice(removeIndex,1);
    renderControls();render();
    if(!reduced.matches) [...root.querySelectorAll('.oc-row')].forEach((row,r)=>{
      [...row.children].filter(n=>n!==add).forEach((node,i)=>{
        const old=before[r]?.[removeIndex!==null&&i>=removeIndex?i+1:i];
        const now=node.getBoundingClientRect();
        node.animate(old?[{transform:`translateX(${old.left-now.left}px) scaleX(${old.width/now.width})`},{transform:'none'}]:
          [{opacity:0,translate:'24px 0'},{opacity:1,translate:'0 0'}],
          {duration:360,easing:'cubic-bezier(.22,1,.36,1)'});
      });
    });
    changing=false;
    if(removeIndex===null)controls.querySelector('.oc-slot:last-of-type select').focus();else add.focus();
  }
  add.onclick=()=>{
    if(mobile.matches||selected.length>=3)return;
    changeColumns();
  };
  const details=el('div',root,'','oc-details');details.setAttribute('aria-live','polite');
  function renderControls() {
  controls.replaceChildren();
  for(let i=0;i<selected.length;i++) {
    const slot=el('div',controls,'','oc-slot');
    const heading=el('div',slot,'','oc-slot-heading');
    const remove=el('button',heading,'− Remove','oc-remove');remove.type='button';
    remove.setAttribute('aria-label',`Remove office ${i+1}: ${selected[i].name}`);
    remove.disabled=selected.length<=2;
    remove.onclick=()=>{
      if(mobile.matches||selected.length<=2)return;
      changeColumns(i);
    };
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
    country.addEventListener('change',()=>{selected[i]=directory.find(o=>o.country===country.value);fill();render(i);});
    office.addEventListener('change',()=>{selected[i]=directory.find(o=>o.slug===office.value);render(i);});
    fill();
  }
  controls.append(add);
  }
  function render(changedIndex=null) {
    root.style.setProperty('--oc-columns',selected.length);
    root.classList.toggle('oc-can-add',selected.length===2);
    add.hidden=selected.length>=3;

    details.replaceChildren();
    const images=el('div',details,'','oc-row oc-images');
    for(const office of selected){const cell=el('div',images);const a=el('a',cell);a.href=office.href;const img=el('img',a);img.src=office.image;img.alt=office.name+' Exterior';img.loading='lazy';if(office.photoCredit&&office.photoCredit!=='CEO SUITE'){const credit=el('a',cell,'Photo: '+office.photoCredit,'atlas-photo-credit');credit.href=office.photoSource;credit.target='_blank';credit.rel='noopener';}}
    const names=el('div',details,'','oc-row oc-names');
    for(const office of selected){const cell=el('div',names);el('p',cell,office.country,'oc-country');el('h2',cell,office.city+' - '+office.name);const link=el('a',cell,'','oc-view');link.href=office.href;el('span',link,'View Office');el('span',link,'↗','oc-view-arrow').setAttribute('aria-hidden','true');}
    const rows=[['Address',o=>o.address],['Office Hours',o=>o.hours||'Contact Office For Details']];
    const normalize=service=>({'Private Office':'Private Offices','Virtual Office':'Virtual Offices'})[service]||service;
    const serviceNames=[...new Set(directory.flatMap(o=>(o.prices||[]).map(p=>normalize(p.service)).filter(Boolean)))].sort((a,b)=>a.localeCompare(b));
    for(const service of serviceNames)rows.push([service,o=>{const price=o.prices?.find(p=>normalize(p.service)===service);return price?(price.price||'Price On Enquiry')+(price.unit?' '+price.unit:''):'Contact Office For Availability';}]);
    rows.push(['Facilities',o=>o.highlights?.map(h=>h.label).filter(Boolean).join(' · ')||'Contact Office For Details'],['Building',o=>o.buildingInfo?.join(' · ')||'Contact Office For Details']);
    for(const [name,value] of rows){const section=el('section',details,'','oc-category');el('h3',section,name);const row=el('div',section,'','oc-row');for(const office of selected)el('p',row,value(office));}
    if(changedIndex!==null&&!reduced.matches) details.querySelectorAll('.oc-row').forEach(row=>{
      row.children[changedIndex]?.animate([{opacity:0,translate:'0 12px'},{opacity:1,translate:'0 0'}],{duration:320,easing:'cubic-bezier(.22,1,.36,1)'});
    });
  }
  mobile.addEventListener('change',()=>{if(root.isConnected)render();});
  renderControls();render();
}
mount();
window.addEventListener('brand:visit',mount);
