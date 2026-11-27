export function bindVisualPage(frame,fields,form,editable,onChange) {
  const doc=frame.contentDocument;
  if(!doc) return;
  doc.addEventListener('click',event=>{if(event.target.closest('a,button')) event.preventDefault();},true);
  doc.addEventListener('submit',event=>event.preventDefault(),true);
  const bind=()=>{
    const nodes=[...doc.querySelectorAll('[data-cms-field]')];
    for(const [id,field] of Object.entries(fields)) {
      if(field.target) for(const node of doc.querySelectorAll(field.target)) {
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
      node.title='Edit '+fields[node.dataset.cmsField].label;
      node.style.outline='1px dashed #772b3580';
      node.style.outlineOffset='3px';
      node.addEventListener('input',()=>{
        input.value=node.textContent;
        input.dispatchEvent(new Event('input',{bubbles:true}));
        onChange();
      });
      input.addEventListener('input',()=>{if(doc.activeElement!==node) node.textContent=input.value;});
    }
  };
  bind();
  const observer=new MutationObserver(bind);
  observer.observe(doc.body,{childList:true,subtree:true});
  frame.addEventListener('load',()=>observer.disconnect(),{once:true});
}
