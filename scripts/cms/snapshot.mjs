export const brands = ['ceosuite', 'workwise'];
const optionalCategories = ['lists', 'landing'];
export const categories = ['pages', 'offices', 'markets', 'media', 'contact', ...optionalCategories];
export const exteriorSlot = 'centennial-tower-exterior';
export const maxImageBytes = 8 * 1024 * 1024;
export const maxSnapshotBytes = 12 * 1024 * 1024;
export const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const keyPattern = /^(ceosuite|workwise)\/[a-f0-9-]{36}\.(jpg|png|webp)$/;
export const revisionPattern = /^(?:0|[1-9][0-9]{0,19}|[a-f0-9]{64})$/;
export const syntheticLanguages = {en:'English', zh:'中文', ja:'日本語', ko:'한국어', ms:'Bahasa Melayu', id:'Bahasa Indonesia', th:'ไทย', vi:'Tiếng Việt', fil:'Filipino'};
export const languagePattern = /^[a-z]{2,3}(?:-ha(?:ns|nt))?$/;
export const emptyBrand = () => Object.fromEntries(categories.map(category => [category, {}]));
export function withOptionalCategories(content) {
  const missing=optionalCategories.filter(category=>!Object.hasOwn(content,category));
  return missing.length?{...content,...Object.fromEntries(missing.map(category=>[category,{}]))}:content;
}
export function stableContent(content) {
  return Object.fromEntries(Object.entries(content).filter(([key,value])=>
    !optionalCategories.includes(key)||!value||Array.isArray(value)||typeof value!=='object'||Object.keys(value).length));
}
export const emptySnapshot = () => ({schema:1, revision:'0', release:null, brands:Object.fromEntries(brands.map(brand => [brand, emptyBrand()]))});

/**
 * @typedef {{archived?:boolean, redirect?:string, name?:string, market?:string, city?:string, address?:string, lat?:number, lon?:number, headline?:string, description?:string, hours?:string, phone?:string, email?:string, info?:string, photo?:string, amenities?:string, services?:string, translations?:Record<string,{headline?:string, description?:string, info?:string}>}} Office
 * @typedef {{name?:string, order?:number, currency?:string, languages?:string[], defaultLanguage?:string, archived?:boolean, redirect?:string}} Market
 * @typedef {{phone?:string, email?:string, address?:string, whatsapp?:string, facebook?:string, linkedin?:string, instagram?:string}} Contact
 * @typedef {{pages:Record<string,Record<string,Record<string,string>>>, offices:Record<string,Office>, markets:Record<string,Market>, media:Record<string,string>, contact:Record<string,Contact>}} Brand
 * @typedef {{schema:1, revision:string, release:string|null, brands:Record<'ceosuite'|'workwise',Brand>}} Snapshot
 */

export function keysOf(snapshot) {
  return [...new Set(brands.flatMap(brand => {
    const content = snapshot.brands[brand];
    const slots=Object.entries(content.media).filter(([slot])=>slot!==exteriorSlot||!content.offices['centennial-tower']?.archived).map(([,key])=>key);
    const pagePhotos=Object.values(content.pages).flatMap(page=>Object.values(page).flatMap(fields=>
      Object.entries(fields).filter(([id])=>id.startsWith('photo-')).map(([,key])=>key)));
    const listPhotos=Object.values(content.lists||{}).filter(item=>!item.archived).map(item=>item.photo);
    return [...slots, ...pagePhotos, ...listPhotos, ...Object.values(content.offices).filter(office => !office.archived)
      .flatMap(office => [office.photo, ...(office.exterior || []), ...(office.interior || [])])];
  }).filter(Boolean))];
}

export function localEndpoint(value, label, production = false) {
  const url = new URL(value);
  const loopback = ['localhost','127.0.0.1','[::1]'].includes(url.hostname);
  if (url.username || url.password || url.hash || (url.protocol !== 'https:' && (production || !loopback || url.protocol !== 'http:'))) {
    throw new Error(label + ' must use HTTPS (HTTP loopback is allowed locally).');
  }
  return url;
}

export const escapeHtml = value => String(value).replace(/[&<>"']/g, char =>
  ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char]);
