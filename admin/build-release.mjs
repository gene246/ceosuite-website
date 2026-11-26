import fs from 'node:fs/promises';
import path from 'node:path';
import {buildSite} from '../scripts/build.mjs';
import {prepareSnapshot} from '../scripts/cms/managed.mjs';
import {regionalSettings,prefix} from '../scripts/locale-routes.mjs';
import {brands,keysOf} from '../scripts/cms/snapshot.mjs';
import {readDiskPhoto} from './disk-repository.mjs';

const [directory,uploads]=process.argv.slice(2);
const snapshot=JSON.parse(await fs.readFile(path.join(directory,'content.json'),'utf8'));
const context=prepareSnapshot(snapshot);
const output=path.join(directory,'site');
await buildSite(output,snapshot,async key=>(await readDiskPhoto(uploads,key)).bytes);
for(const brand of brands) {
  const locale=(context.settings||regionalSettings)[brand].defaultLocale;
  await fs.access(path.join(output,prefix(brand,locale),'index.html'));
}
for(const key of keysOf(snapshot)) await fs.access(path.join(output,'shared','cms-media',key));
