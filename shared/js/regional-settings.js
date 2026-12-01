// Operational settings shared by location lists, forms and price displays.
export const locationOrder=['Singapore','Hong Kong','South Korea','Malaysia','Indonesia','Philippines','Thailand','Vietnam','China'];
export const currencies={Singapore:'SGD','Hong Kong':'HKD','South Korea':'KRW',Malaysia:'MYR',Indonesia:'IDR',Philippines:'PHP',Thailand:'THB',Vietnam:'VND',China:'CNY'};
const managedMarkets=globalThis.window?.CMS_PUBLISHED?.markets;
if(managedMarkets && window.CMS_PUBLISHED.marketListsChanged){
  locationOrder.splice(0,locationOrder.length,...managedMarkets.map(market=>market.name));
  for(const market of managedMarkets) currencies[market.name]=market.currency;
}
export const messaging={default:['whatsapp','email'],'South Korea':['whatsapp','email','kakaotalk'],Thailand:['whatsapp','email','line'],China:['whatsapp','email','wechat']};
export function compareLocations(a,b){
  const rank=name=>locationOrder.includes(name)?locationOrder.indexOf(name):locationOrder.length;
  return rank(a)-rank(b)||a.localeCompare(b,'en');
}
export function formatLocationLabel(label) {
  if(label!==label.toUpperCase()&&label!==label.toLowerCase()) return label;
  return label.toLowerCase().replace(/(^|[\s-])(\p{Script=Latin})/gu,(_,separator,letter)=>separator+letter.toUpperCase());
}
export function preserveEnglishLocationLabel(href,original,replacement,locale) {
  return /^en(?:-|$)/i.test(locale)&&/[?&]ceo_(?:loc|state)=/.test(href||'')&&
    original.trim().toLowerCase()===replacement.trim().toLowerCase();
}
export function displayCountry(country,locale='en',market){
  const hongKong=market?market==='hk':country==='Hong Kong';
  return hongKong&&/-cn$/i.test(locale)?managedMarkets?.find(row=>row.code==='cn')?.name||'China':country;
}

export function locationMenuLayout(groups,region) {
  const pinned=region==='cn'
    ?[['sg','kr','my','id','ph'],['th','vn','cn']]
    :[['sg','hk','kr','my','id'],['ph','th','vn','cn']];
  const byCode=new Map(groups.map(group=>[group.region?.code,group]));
  const columns=pinned.map(codes=>codes.map(code=>byCode.get(code)).filter(Boolean));
  const fixed=new Set(columns.flat());
  const added=groups.filter(group=>!fixed.has(group));
  const stacked=[...fixed,...added];
  // A heading and group spacing take about two link rows. An empty market has one homepage link.
  const rows=group=>2+(group.states.length||1);
  const heights=columns.map(column=>column.reduce((height,group)=>height+rows(group),0));
  let next=0;
  for(const group of added) {
    const gap=heights[0]-heights[1];
    const side=Math.abs(gap)<=2?next:gap>0?1:0;
    columns[side].push(group);
    heights[side]+=rows(group);
    next=1-side;
  }
  return {columns,stacked};
}
export function formatPrice(amount,country,locale='en'){
  const currency=currencies[country];
  if(!currency)throw new Error('Unknown price location: '+country);
  return new Intl.NumberFormat(locale,{style:'currency',currency}).format(amount);
}
// Format existing quoted amounts only; never convert prices between currencies.
export function formatPriceText(text,locale='en'){
  return text.replace(/\b(SGD|HKD|KRW|MYR|IDR|PHP|THB|VND|CNY|RMB)\s+([\d,]+(?:\.\d+)?)/g,(_,code,amount)=>{
    const currency=code==='RMB'?'CNY':code;
    const country=Object.keys(currencies).find(country=>currencies[country]===currency);
    return formatPrice(Number(amount.replace(/,/g,'')),country,locale);
  });
}
