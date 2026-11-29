export function editionLanguage(edition) {
  const [lang,script]=edition.toLowerCase().split('-');
  if(lang!=='zh') return lang;
  return ['hk','hant','tw','mo'].includes(script)?'zh-Hant':'zh-Hans';
}

// Translate list items separately so the office renderer keeps its row and column boundaries.
export async function fillOfficeEditions({editions,translations,source,keepPrices,translate,onError}) {
  const groups=new Map();
  for(const edition of editions) {
    const missing=Object.keys(source).filter(key=>source[key]&&!translations[edition]?.[key]?.trim());
    if(!missing.length) continue;
    const language=editionLanguage(edition);
    if(!groups.has(language)) groups.set(language,[]);
    groups.get(language).push({edition,missing});
  }
  const failed=[];
  let filled=0;
  async function fillLanguage([language,entries]) {
    const parts=new Map();
    const pieces=value=>value.split(/(\r?\n|[ \t]*\|[ \t]*)/);
    function needsTranslation(part,index,array,key) {
      return part.trim()&&index%2===0&&/\p{L}/u.test(part)&&
        !(key==='services'&&keepPrices&&array[index-1]?.includes('|'));
    }
    function visit(key,collect) {
      return pieces(source[key]).map((part,i,array)=>{
        if(!needsTranslation(part,i,array,key)) return part;
        if(collect) parts.set(part,part);
        return parts.get(part);
      }).join('');
    }
    for(const {missing} of entries) for(const key of missing) visit(key,true);
    try {
      const texts=[...parts.keys()];
      if(language!=='en'&&texts.length) {
        const results=await translate(language,texts);
        if(results.length!==texts.length||results.some(text=>typeof text!=='string'||!text.trim()||/[\r\n|]/.test(text))) throw Error('The translator returned incomplete edition text.');
        texts.forEach((text,i)=>parts.set(text,results[i].trim()));
      }
      for(const {edition,missing} of entries) {
        const copy=translations[edition]||={};
        for(const key of missing) copy[key]=visit(key,false);
        filled++;
      }
    } catch(error) {
      onError?.(error);
      failed.push(...entries.map(entry=>entry.edition));
    }
  }
  const remaining=groups.entries();
  async function worker() {for(const group of remaining) await fillLanguage(group);}
  await Promise.all(Array.from({length:Math.min(3,groups.size)},worker));
  return {filled,failed:failed.sort()};
}
