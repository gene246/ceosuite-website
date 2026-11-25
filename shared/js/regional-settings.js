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
export function displayCountry(country,locale='en'){
  return country==='Hong Kong'&&locale.startsWith('zh')?'China':country;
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
