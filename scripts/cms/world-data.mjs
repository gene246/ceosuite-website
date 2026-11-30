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

// City-states list themselves as their only state, matching the website's menus.
const cityStates = new Set(['SG','HK','MO','MC','VA','GI','BH']);
const languagePattern = /^[a-z]{2,3}$/;
const countries = {};
for (const [code, rows] of Object.entries(currencies)) {
  if (!/^[A-Z]{2}$/.test(code) || !territories[code] || ['EU','EZ','UN','ZZ','XK'].includes(code)) continue;
  const current = rows.map(row => Object.entries(row)[0]).find(([, value]) => !value._to && value._tender !== 'false');
  if (!current) continue;
  const spoken = Object.entries(info[code]?.languagePopulation || {})
    .filter(([, value]) => ['official','de_facto_official'].includes(value._officialStatus))
    .sort((a, b) => Number(b[1]._populationPercent) - Number(a[1]._populationPercent))
    .map(([lang]) => lang.split('_')[0]).filter(lang => languagePattern.test(lang));
  const languages = [...new Set([...spoken.slice(0, 3), 'en'])];
  const name = ['HK','MO','PS'].includes(code) ? territories[code + '-alt-short'] : territories[code];
  // A handful of grouping regions (Indonesia's islands, the UK's nations) is
  // replaced by the provinces or counties inside them.
  let ids = containment[code]?._contains || [];
  if (ids.length < 10 && ids.filter(id => containment[id]).length > ids.length / 2)
    ids = ids.flatMap(id => containment[id]?._contains || [id]);
  const states = cityStates.has(code) ? [name] :
    [...new Set(ids.map(id => subdivisionNames[id]).filter(Boolean))].sort((a, b) => a.localeCompare(b));
  countries[code] = {name, currency: current[0], languages, states: states.length ? states : [name]};
}

const output = {
  source: 'Unicode CLDR ' + version + ' (Unicode License v3, https://www.unicode.org/license.txt)',
  countries: Object.fromEntries(Object.entries(countries).sort((a, b) => a[1].name.localeCompare(b[1].name))),
};
const target = fileURLToPath(new URL('../../admin/public/world-data.json', import.meta.url));
await fs.writeFile(target, JSON.stringify(output) + '\n');
console.log('Wrote', Object.keys(countries).length, 'countries to', path.relative(process.cwd(), target));
