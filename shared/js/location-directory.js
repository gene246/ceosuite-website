import {cities} from './office-globe-data.js';
import {compareLocations,displayCountry} from './regional-settings.js';
export {locationMenuLayout} from './regional-settings.js';

const countries={Singapore:'Singapore',Beijing:'China',Hangzhou:'China',Shanghai:'China','Hong Kong':'Hong Kong',Jakarta:'Indonesia','Kuala Lumpur':'Malaysia',Manila:'Philippines',Seoul:'South Korea',Bangkok:'Thailand',Hanoi:'Vietnam','Ho Chi Minh City':'Vietnam'};
export const slug=value=>value.toLowerCase().replace(/[^a-z0-9]+/g,'-');
export const countryOrder=compareLocations;
const ceoRoot=new URL('../../ceosuite/',import.meta.url);
// Existing map embeds are the source of building coordinates. Explicit coordinates
// are maintained in office-globe-data for offices whose embed has only a place ID.
export const directory=cities.flatMap(state=>state.offices.map(office=>{
  const source=(window.CEO_LOCATIONS||[]).find(o=>o.name===office.name)||{};
  const coords=source.map?.match(/!2d(-?[\d.]+)!3d(-?[\d.]+)/);
  const edition=office.translations?.[document.documentElement.dataset.locale||document.documentElement.lang]||{};
  return {...source,...office,...edition,city:state.name,displayCity:edition.city||state.name, stateLat:state.lat, stateLon:state.lon,
    country:state.country||countries[state.name]||source.country||office.country,
    slug:source.slug||office.href.split('/').pop().replace('.html',''),
    href:new URL(office.href,ceoRoot).href,image:office.image?new URL(office.image,ceoRoot).href:'',
    exteriorPhotos:(office.exteriorPhotos||[office.image]).filter(Boolean).map(p=>new URL(p,ceoRoot).href),
    lat:office.lat??(coords?Number(coords[2]):undefined),lon:office.lon??(coords?Number(coords[1]):undefined)
  };
})).sort((a,b)=>countryOrder(a.country,b.country)||a.city.localeCompare(b.city,'en')||a.name.localeCompare(b.name,'en'));

export function countryGroups(offices=directory,locale=document.documentElement.lang) {
  offices=offices.map(o=>({...o,country:displayCountry(o.country,locale,o.market)}));
  const groups=[];
  for(const country of [...new Set(offices.map(o=>o.country))].sort(countryOrder)) {
    const states=[...new Set(offices.filter(o=>o.country===country).map(o=>o.city))].sort((a,b)=>a.localeCompare(b,'en')).map(name=>({
      name,displayName:offices.find(o=>o.country===country&&o.city===name)?.displayCity||name,
      offices:offices.filter(o=>o.country===country&&o.city===name)}));
    groups.push({country,states});
  }
  return groups;
}

export function stateUrl(name,market) {
  const added=market&&window.CMS_PUBLISHED?.footerStates?.find(place=>place.city===name&&place.market===market);
  if(added?.query)return new URL('locations.html?'+added.query,ceoRoot).href;
  const page=(window.BRAND_PAGES||[]).find(p=>p.city===slug(name));
  const managed=window.CMS_PUBLISHED?.officeChanges.length;
  const query=managed?'ceo_loc='+encodeURIComponent(slug(name)):'city='+encodeURIComponent(name);
  return new URL(page?.path||'locations.html?'+query,ceoRoot).href;
}
