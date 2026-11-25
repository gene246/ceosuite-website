// Local-only recreation of CEO SUITE's sales-chat flow. No transport or persistence.
import {directory, countryGroups} from './location-directory.js';

const icon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M20 11.5a8 8 0 0 1-8 8H5l-3 2v-10a9 9 0 1 1 18 0Z"/><path d="M7 10h10M7 14h6"/></svg>';
const notice='Preview only — messages and requests are not sent.';
const serviceCopy={
 'Private Offices':'Private offices are a great choice for teams that want a quiet, secure, dedicated space with more privacy and control.',
 'Day Office':'Day offices are ideal when you need a private workspace for a short visit, meetings, or a flexible one-day arrangement.',
 'Dedicated Workstation':'A dedicated workstation gives you a consistent desk in a shared professional environment.',
 'Day Pass':'Coworking is a flexible, collaborative option where you can work alongside other professionals.',
 'Coworking':'Coworking is a flexible, collaborative option where you can work alongside other professionals.',
 'Virtual Offices':'A virtual office gives you a business presence, mail handling, and support without a full-time physical desk.',
 'Meeting Rooms':'Meeting rooms provide a professional space for presentations, client meetings, or team discussions.'
};
const consent='I consent to receive CEOSUITE news, offers, and updates by email and understand that I can withdraw consent at any time.';
let panel, launcher, body, officePanel, composer, office, service, imageIndex=0;
let lead={};
const site=document.documentElement.dataset.site;
const brandName=site==='workwise'?'Work Wise':'CEOSUITE';
const base=new URL('../../'+site+'/',import.meta.url);
// Work Wise pages do not load CEO_LOCATIONS or its brand/price metadata.
// Use the same location catalogue as the Work Wise location pages instead.
if(site==='workwise')await import('../../workwise/data/locations.js');
const availableOffices=site==='workwise'?(window.WW_LOCATIONS||[]).map(o=>({
 ...o,country:'Hong Kong',image:new URL(o.heroImage,base).href,
 exteriorPhotos:[o.heroImage,o.cardImage].filter(Boolean).map(p=>new URL(p,base).href),
 services:o.solutions.map(s=>s.title==='Private offices'?'Private Offices':s.title)
})):directory.filter(o=>o.brand!=='workwise'&&!o.href.includes('/workwise/'));
function el(tag,className,text){const node=document.createElement(tag);if(className)node.className=className;if(text)node.textContent=text;return node;}
function button(text,action){const node=el('button','chat-action',text);node.type='button';node.addEventListener('click',action);return node;}
function say(text,user=false){body.append(el('p',user?'chat-message chat-user':'chat-message',text));body.scrollTop=body.scrollHeight;}
function choices(items){const row=el('div','chat-choices');for(const [text,action] of items)row.append(button(text,()=>{row.remove();say(text,true);action();}));body.append(row);body.scrollTop=body.scrollHeight;}
function field(form,label,type='text',placeholder=label,required=true){const wrap=el('label','chat-field');wrap.append(el('span','',label));const input=el('input');input.type=type;input.name=label;input.placeholder=placeholder;input.required=required;wrap.append(input);form.append(wrap);return input;}
function select(form,label,values){const wrap=el('label','chat-field');wrap.append(el('span','',label));const input=el('select');input.name=label;input.setAttribute('aria-label',label);input.required=true;for(const value of values){const option=el('option','',value);option.value=value;input.append(option);}wrap.append(input);form.append(wrap);return input;}
function submit(form,text,action){const b=button(text,()=>{});b.type='submit';form.append(b);form.addEventListener('submit',event=>{event.preventDefault();if(form.reportValidity())action();});}
function start(){
 body.replaceChildren();office=service=null;officePanel.hidden=true;composer.hidden=true;
 const form=el('form','chat-lead');form.append(el('h2','','Start Chat'),el('p','chat-intro','In order to help us serve you better, please provide some information before initiating the chat with a representative.'));
 const name=field(form,'Name');name.autocomplete='name';const email=field(form,'Email','email');email.autocomplete='email';const company=field(form,'Company');company.autocomplete='organization';
 for(const input of [name,company])input.addEventListener('input',()=>input.setCustomValidity(input.value.trim()?'':'Please fill out this field.'));
 submit(form,'Continue',()=>{lead={Name:name.value.trim(),Email:email.value.trim(),Company:company.value.trim()};body.replaceChildren();countries();});body.append(form);
}
function countries(){
 office=service=null;officePanel.hidden=true;composer.hidden=true;
 say("Hello, I'm Claire! Which country are you interested in?");
 choices(countryGroups(availableOffices).map(group=>[group.country,()=>offices(group.country)]));
}
function offices(country){
 service=null;composer.hidden=true;say(`${country} is a great choice!\n\nWhich office are you interested in?`);
 choices(availableOffices.filter(o=>o.country===country).map(o=>[`${o.city} – ${o.name}`,()=>{office=o;imageIndex=0;showOffice();services();}]));
}
function showOffice(){
 officePanel.hidden=false;officePanel.replaceChildren();const photos=[...new Set([...office.exteriorPhotos,...(office.gallery||[]).map(p=>new URL(p,base).href)])];
 const photo=el('img');photo.src=photos[imageIndex%photos.length]||office.image;photo.alt=office.name;officePanel.append(photo);
 const controls=el('div','chat-photo-controls');for(const [label,step,glyph] of [['Previous office image',-1,'←'],['Next office image',1,'→']]){const b=button(glyph,()=>{imageIndex=(imageIndex+step+photos.length)%photos.length;showOffice();});b.setAttribute('aria-label',label);b.disabled=photos.length<2;controls.append(b);}officePanel.append(controls,el('h3','',office.name),el('p','',office.address||''));
 if(service){const price=office.prices?.find(p=>p.service===service)?.price;officePanel.append(el('p','chat-price',price||'Pricing available on request'));}
 const close=button('×',()=>officePanel.hidden=true);close.classList.add('chat-office-close');close.setAttribute('aria-label','Close office card');officePanel.append(close);
}
function services(){
 say(`${office.name} is a great choice!\n\nWhat type of workspace are you looking for?`);
 const available=office.services||office.prices?.map(p=>p.service)||[];
 if(!available.length){say('Workspace availability is not included in this local preview.');actions();return;}
 choices([...new Set(available)].map(name=>[name,()=>{service=name;showOffice();if(serviceCopy[name])say(serviceCopy[name]);say('You can ask me a question, request a quote, or book a tour.');composer.hidden=false;actions();}]));
}
function actions(){choices([['Request Quote',()=>confirm('quote')],['Book a Tour',()=>confirm('tour')],['Speak to a Live Agent',()=>{say('Live-agent connection is unavailable in this preview.');requestForm('callback');}],['Main Menu',countries]]);}
function confirm(type){if(!office||!service){say('Please choose an office and workspace first.');countries();return;}say(`Do you want to ${type==='tour'?'book a tour':'get a quote'} for ${service} at ${office.name}?`);choices([['Yes',()=>requestForm(type)],['No',()=>offices(office.country)]]);}
function dateValue(date){return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;}
function requestForm(type){
 composer.hidden=true;officePanel.hidden=true;const form=el('form','chat-request');const callback=type==='callback',tour=type==='tour';
 form.append(el('h3','',callback?'Request a callback':tour?'Tour details':'Quote details'));
 const phoneRow=el('div','chat-phone-row');form.append(phoneRow);const code=field(phoneRow,'Country code','tel',site==='workwise'?'+852':'+65'),phone=field(phoneRow,'Phone number','tel');code.pattern='\\+[0-9]{1,3}';code.autocomplete='tel-country-code';phone.pattern=String.raw`[0-9 \(\)\-]{6,20}`;phone.autocomplete='tel-national';
 if(callback){
  const times=Array.from({length:16},(_,i)=>`${String(9+Math.floor(i/2)).padStart(2,'0')}:${i%2?'30':'00'}`);
  const from=select(form,'Preferred callback range',times.slice(0,-1)),to=select(form,'End time',times.slice(1));
  from.addEventListener('change',()=>{to.replaceChildren(...times.filter(t=>t>from.value).map(t=>new Option(t,t)));});
 }else{
  const team=field(form,'Team count','number');team.min='1';team.step='1';
  const date=field(form,tour?'Date':'Preferred Start Date','date');date.min=dateValue(new Date());date.addEventListener('input',()=>{const day=new Date(date.value+'T12:00:00').getDay();date.setCustomValidity(day===0||day===6?'Please select a weekday.':'');});
  if(tour)select(form,'Time',Array.from({length:17},(_,i)=>{const hour=9+Math.floor(i/2);return `${(hour+11)%12+1}:${i%2?'30':'00'} ${hour>=12?'PM':'AM'}`;}));
  else{const term=select(form,'Contract Term',['Select term',...Array.from({length:12},(_,i)=>`${i+1} ${i?'months':'month'}`)]);term.options[0].value='';term.options[0].disabled=true;}
  const label=el('label','chat-field');label.append(el('span','','Final remarks'));const remarks=el('textarea');remarks.name='Final remarks';remarks.rows=3;remarks.placeholder=tour?'Preferred start date, term, or other details.':'Layout, amenities, or anything else we should know.';label.append(remarks);form.append(label);
  const opt=el('label','chat-consent');const checkbox=el('input');checkbox.type='checkbox';checkbox.name='Email updates';opt.append(checkbox,el('span','',consent.replace('CEOSUITE',brandName)));form.append(opt);
 }
 submit(form,callback?'Request callback':'Submit',()=>{
  const summary=el('dl','chat-summary');for(const [key,value] of [...Object.entries(lead),...new FormData(form)]){summary.append(el('dt','',key),el('dd','',value));}
  form.replaceWith(summary);say(notice);composer.hidden=false;actions();
 });body.append(form);form.scrollIntoView({block:'nearest'});code.focus({preventScroll:true});
}
function mount(){
 if(!['ceosuite','workwise'].includes(site))return;
 if(document.querySelector('.workspace-chat'))return;
 const whatsapp=document.querySelector('.workspace-whatsapp');
 const dock=document.querySelector('.regional-contact-dock');if(!whatsapp&&!dock)return;
 launcher=button('',()=>{panel.hidden=false;panel.showModal();launcher.setAttribute('aria-expanded','true');});launcher.className='workspace-chat';launcher.innerHTML=icon+'<span>Chat</span>';launcher.setAttribute('aria-label','Chat');launcher.setAttribute('aria-haspopup','dialog');launcher.setAttribute('aria-expanded','false');if(dock)dock.append(launcher);else whatsapp.after(launcher);
 panel=el('dialog','ceo-chat');panel.hidden=true;panel.setAttribute('aria-label','Chat with Sales');
 const header=el('header','chat-header');const avatar=el('div','chat-avatar','C');const heading=el('div');heading.append(el('strong','','Claire from '+brandName),el('small','','Workspace consultant · Preview'));const close=button('×',()=>panel.close());close.setAttribute('aria-label','Close chat');header.append(avatar,heading,el('span','chat-language','EN'),close);
 const layout=el('div','chat-layout');officePanel=el('aside','chat-office');officePanel.hidden=true;body=el('div','chat-body');body.setAttribute('role','log');body.setAttribute('aria-live','polite');layout.append(officePanel,body);
 composer=el('form','chat-composer');const input=field(composer,'Message','text','Type your question...');input.maxLength=2000;submit(composer,'Send',()=>{if(!input.value.trim())return;say(input.value,true);input.value='';say('Automated replies are unavailable in this preview. You can explore offices, request a quote, or book a tour above.');});
 panel.append(header,el('p','chat-preview-note',notice),layout,composer);document.body.append(panel);start();
 panel.addEventListener('close',()=>{panel.hidden=true;lead={};composer.reset();start();launcher.setAttribute('aria-expanded','false');launcher.focus();});
 panel.addEventListener('click',event=>{if(event.target===panel){const r=panel.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)panel.close();}});
}
const sheet=document.createElement('link');sheet.rel='stylesheet';sheet.href=new URL('../css/chat-preview.css',import.meta.url);document.head.append(sheet);
mount();window.addEventListener('brand:visit',mount);
