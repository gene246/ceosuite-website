// Builds admin/public/world-data.json from Unicode CLDR so the editor can list
// every country, its first-level states, currency and official languages.
//
// Regenerate (only needed for a newer CLDR release):
//   npm pack cldr-core cldr-localenames-full cldr-subdivisions-full
//   extract each .tgz into <dir>/core, <dir>/names and <dir>/subs
//   node scripts/cms/world-data.mjs <dir>
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const dir = process.argv[2];
if (!dir) throw new Error('Pass the folder holding the extracted CLDR packages.');
const read = async file => JSON.parse(await fs.readFile(path.join(dir, file), 'utf8'));

const territories = (await read('names/package/main/en/territories.json')).main.en.localeDisplayNames.territories;
const currencies = (await read('core/package/supplemental/currencyData.json')).supplemental.currencyData.region;
const info = (await read('core/package/supplemental/territoryInfo.json')).supplemental.territoryInfo;
const containment = (await read('core/package/supplemental/subdivisionContainment.json')).supplemental.subdivisionContainment;
const subdivisionNames = (await read('subs/package/subdivisions/en/en.json')).subdivisions.localeDisplayNames.subdivisions;
const version = (await read('core/package/package.json')).version;

const websiteLabels = {SG:['Singapore'], HK:['Hong Kong']};
// The Hong Kong Home Affairs Department lists these districts separately from ISO 3166-2.
const hongKongDistricts = ['Central and Western','Eastern','Southern','Wan Chai','Kowloon City','Yau Tsim Mong',
  'Sham Shui Po','Wong Tai Sin','Kwun Tong','Tai Po','Yuen Long','Tuen Mun','North','Sai Kung','Sha Tin',
  'Tsuen Wan','Kwai Tsing','Islands'];
// Vietnam's current 34 province-level units supersede the older CLDR list.
const vietnamProvinces = ['Hanoi','Cao Bằng','Tuyên Quang','Điện Biên','Lai Châu','Sơn La','Lào Cai',
  'Thái Nguyên','Lạng Sơn','Quảng Ninh','Bắc Ninh','Phú Thọ','Hải Phòng','Hưng Yên','Ninh Bình',
  'Thanh Hóa','Nghệ An','Hà Tĩnh','Quảng Trị','Huế','Đà Nẵng','Quảng Ngãi','Gia Lai','Khánh Hòa',
  'Đắk Lắk','Lâm Đồng','Đồng Nai','Ho Chi Minh City','Tây Ninh','Đồng Tháp','Vĩnh Long','An Giang',
  'Cần Thơ','Cà Mau'];
const extraCurrencies = {AQ:'',CP:'EUR',CQ:'GBP',XK:'EUR'};
const omitted = new Set(['EU','EZ','QO','UN','XA','XB','ZZ']);
const extraNames = {cnhk:territories['HK-alt-short'],cnmo:territories['MO-alt-short'],cnnm:'Inner Mongolia',cntw:territories.TW};
const updatedNames = {phcom:'Davao de Oro',phmou:'Mountain Province'};
const languagePattern = /^[a-z]{2,3}$/;
const today = new Date().toISOString().slice(0, 10);
const countries = {};
for (const [code, territory] of Object.entries(territories)) {
  if (!/^[A-Z]{2}$/.test(code) || omitted.has(code)) continue;
  const rows = currencies[code] || [];
  const current = rows.map(row => Object.entries(row)[0]).find(([, value]) =>
    value._tender !== 'false' && (!value._from || value._from <= today) && (!value._to || value._to >= today));
  const spoken = Object.entries(info[code]?.languagePopulation || {})
    .filter(([, value]) => ['official','de_facto_official'].includes(value._officialStatus))
    .sort((a, b) => Number(b[1]._populationPercent) - Number(a[1]._populationPercent))
    .map(([lang]) => lang.split('_')[0]).filter(lang => languagePattern.test(lang));
  const languages = [...new Set([...spoken, 'en'])];
  const name = ['HK','MO','PS'].includes(code) ? territories[code + '-alt-short'] : territory;
  let ids = containment[code]?._contains || [];
  // CLDR groups Indonesia's provinces by island. The UK also keeps its four home nations.
  if (code==='ID') ids = ids.flatMap(id => containment[id]?._contains || [id]);
  if (code==='PH') ids = ids.flatMap(id => [id,...(containment[id]?._contains || [])]);
  if (ids.length<10&&ids.filter(id=>containment[id]).length>ids.length/2)
    ids = ids.flatMap(id=>[id,...(containment[id]?._contains || [])]);
  const states = [...new Set([
    ...(websiteLabels[code] || []),
    ...(code==='HK' ? hongKongDistricts : []),
    ...(code==='PH' ? ['Negros Island Region'] : []),
    ...(code==='VN' ? vietnamProvinces : ids.map(id => updatedNames[id] || subdivisionNames[id] || extraNames[id]).filter(Boolean)),
  ])].sort((a, b) => a.localeCompare(b,'en'));
  countries[code] = {name, currency: current?.[0] ?? extraCurrencies[code] ?? '', languages, states: states.length ? states : [name]};
}

const output = {
  source: 'Unicode CLDR ' + version + ' (Unicode License v3, https://www.unicode.org/license.txt)',
  countries: Object.fromEntries(Object.entries(countries).sort((a, b) => a[1].name.localeCompare(b[1].name,'en'))),
};
const target = fileURLToPath(new URL('../../admin/public/world-data.json', import.meta.url));
await fs.writeFile(target, JSON.stringify(output) + '\n');
const reference = fileURLToPath(new URL('../../docs/countries-and-states.txt', import.meta.url));
const lines = [
  'CMS country and state reference',
  output.source,
  'Hong Kong districts: https://www.had.gov.hk/en/18_districts/my_map.htm',
  'Philippine regions and provinces: https://psa.gov.ph/classification/psgc',
  'Vietnam province-level units: https://vanban.chinhphu.vn/?docid=214409&pageid=27160',
  'Includes CLDR countries and territories and their main subdivisions. Country names also appear where the CMS uses a whole-territory listing.',
  '',
];
for (const [code, row] of Object.entries(output.countries)) {
  lines.push(row.name+' ('+code+') · '+(row.currency||'No official currency'), ...row.states.map(state => '  '+state), '');
}
await fs.writeFile(reference, lines.join('\n'));
console.log('Wrote', Object.keys(countries).length, 'countries and territories to', path.relative(process.cwd(), target), 'and', path.relative(process.cwd(), reference));
