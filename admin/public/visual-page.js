export function bindVisualPage(frame,fields,form,editable,onSelect,photoUrl) {
  const doc=frame.contentDocument;
  if(!doc) return;
  doc.addEventListener('click',event=>{if(event.target.closest('a,button')) event.preventDefault();},true);
  doc.addEventListener('submit',event=>event.preventDefault(),true);
  const bind=()=>{
    const nodes=[...doc.querySelectorAll('[data-cms-field]')];
    for(const [id,field] of Object.entries(fields)) {
      if(field.target&&(!field.when||doc.querySelector(field.when))) for(const node of doc.querySelectorAll(field.target)) {
        if(!node.children.length) {node.dataset.cmsField=id;nodes.push(node);}
      }
    }
    for(const node of nodes) {
      const input=form.elements[node.dataset.cmsField];
      if(!input||node.dataset.cmsBound) continue;
      node.dataset.cmsBound='true';
      if(node.textContent!==input.value) node.textContent=input.value;
      if(!editable) continue;
      node.contentEditable='plaintext-only';
      node.tabIndex=0;
      node.title='Edit '+(fields[node.dataset.cmsField].editorLabel||fields[node.dataset.cmsField].label);
      node.style.outline='1px dashed #772b35';
      node.style.outlineOffset='3px';
      node.style.cursor='text';
      node.addEventListener('focus',()=>onSelect(node.dataset.cmsField));
      node.addEventListener('input',()=>{
        input.value=node.innerText;
        input.dispatchEvent(new Event('input',{bubbles:true}));
      });
      input.addEventListener('input',()=>{if(doc.activeElement!==node) node.textContent=input.value;});
    }
    for(const img of doc.querySelectorAll('img[data-cms-photo]')) {
      const id=img.dataset.cmsPhoto,input=form.elements[id];
      if(!input||img.dataset.cmsBound) continue;
      img.dataset.cmsBound='true';
      const alt=form.elements[fields[id].altId];
      const updateAlt=()=>{img.alt=alt.value;};
      if(alt) {alt.addEventListener('input',updateAlt);updateAlt();}
      const originals=[...img.parentElement.querySelectorAll(':scope > source'),img].map(node=>
        [node,['src','srcset','data-src','data-srcset','data-lazy-src','data-deferred-src','sizes','data-sizes'].map(name=>[name,node.getAttribute(name)])]);
      const update=()=>{
        for(const [node,attributes] of originals) for(const [name,value] of attributes) {
          if(input.value||value===null) node.removeAttribute(name);
          else node.setAttribute(name,value);
        }
        if(input.value) img.src=photoUrl(input.value);
      };
      input.addEventListener('input',update);
      if(input.value) update();
      if(!editable) continue;
      img.tabIndex=0;
      img.title='Replace '+fields[id].label;
      img.style.outline='2px dashed #772b35';
      img.style.outlineOffset='-3px';
      img.style.cursor='pointer';
      img.addEventListener('click',()=>onSelect(id));
      img.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();onSelect(id);}});
    }
  };
  bind();
  const observer=new MutationObserver(bind);
  observer.observe(doc.body,{childList:true,subtree:true});
  frame.addEventListener('load',()=>observer.disconnect(),{once:true});
}
