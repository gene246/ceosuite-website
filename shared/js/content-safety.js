/* Rich text is first-party content. This allow-list also protects a future CMS boundary. */
(()=>{
  const tags=new Set('P BR HR H2 H3 H4 H5 H6 UL OL LI STRONG B EM I U S A BLOCKQUOTE FIGURE FIGCAPTION IMG TABLE THEAD TBODY TR TH TD DIV SPAN'.split(' '));
  const attributes=new Set('class title alt width height colspan rowspan'.split(' '));
  const safeURL=value=>{
    try{return ['http:','https:','mailto:','tel:'].includes(new URL(value,document.baseURI).protocol);}catch{return false;}
  };
  function html(value){
    const template=document.createElement('template');template.innerHTML=String(value||'');
    for(const node of [...template.content.querySelectorAll('*')]){
      if(!tags.has(node.tagName)){node.remove();continue;}
      for(const attr of [...node.attributes]){
        const key=attr.name.toLowerCase();
        if(attributes.has(key))continue;
        if((key==='href'&&node.tagName==='A'||key==='src'&&node.tagName==='IMG')&&safeURL(attr.value))continue;
        node.removeAttribute(attr.name);
      }
      if(node.tagName==='A')node.rel='noopener';
    }
    return template.innerHTML;
  }
  function escape(value){return String(value==null?'':value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));}
  window.SafeContent=Object.freeze({html,escape});
})();
