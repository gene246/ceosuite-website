import {emptySnapshot,keysOf} from '../scripts/cms/snapshot.mjs';
import {validateBrand,ContentError} from '../scripts/cms/validate.mjs';
import {prepareSnapshot} from '../scripts/cms/managed.mjs';
import {one,transaction} from './database.mjs';
import {randomUUID} from 'node:crypto';

export class ConflictError extends Error {status=409;}
export class MissingError extends Error {status=404;}

export async function readPublished(db) {
  const row=await one(db,'SELECT r.id,r.release_id,r.content FROM cms_publication p LEFT JOIN cms_revisions r ON p.revision_id=r.id WHERE p.id=1');
  if (!row) throw new Error('CMS migration must run first.');
  return row.id ? {...row.content,revision:String(row.id),release:row.release_id} : emptySnapshot();
}

export async function readDraft(db,brand) {
  const row=await one(db,'SELECT content,version FROM cms_drafts WHERE brand=?',[brand]);
  if (!row) throw new MissingError('Draft not found.');
  return {...row,version:String(row.version)};
}

export async function mediaFor(db,brand,key) {
  const row=await one(db,'SELECT object_key,content_type,byte_count,sha256 FROM cms_media WHERE brand=? AND object_key=?',[brand,key]);
  if (!row) throw new MissingError('Photo not found.');
  return row;
}

async function verifyMedia(db,brand,data) {
  const keys=keysOf({brands:{...emptySnapshot().brands,[brand]:data}});
  for(const key of keys) {
    if (!(await one(db,'SELECT 1 FROM cms_media WHERE brand=? AND object_key=?',[brand,key]))) {
      throw new ContentError('Choose an uploaded photo for this brand.');
    }
  }
}

export async function saveDraft(pool,brand,actor,version,{category,id,value}) {
  return transaction(pool,async db=>{
    const row=await one(db,'SELECT content,version FROM cms_drafts WHERE brand=? FOR UPDATE',[brand]);
    if (String(row.version)!==version) throw new ConflictError('Someone saved this draft. Reload and review the current values.');
    const data=row.content;
    if (value===null) delete data[category][id];
    else data[category][id]=value;
    validateBrand(brand,data,{draft:true});
    await verifyMedia(db,brand,data);
    await db.execute('UPDATE cms_drafts SET content=?,version=version+1,updated_by=? WHERE brand=?',
      [JSON.stringify(data),actor,brand]);
    return {content:data,version:String(BigInt(version)+1n)};
  });
}

export async function createRevision(pool,brand,actor,version,restoreId,checkMedia) {
  return transaction(pool,async db=>{
    const pointer=await one(db,'SELECT revision_id FROM cms_publication WHERE id=1 FOR UPDATE');
    const prior=pointer.revision_id ? await one(db,'SELECT brand,content FROM cms_revisions WHERE id=?',[pointer.revision_id]) : null;
    const snapshot=prior?.content||emptySnapshot();
    const draft=await one(db,'SELECT content,version FROM cms_drafts WHERE brand=? FOR UPDATE',[brand]);
    if (String(draft.version)!==version) throw new ConflictError('Reload the draft before publishing.');
    if (restoreId) {
      const picked=await one(db,'SELECT content FROM cms_revisions WHERE brand=? AND id=?',[brand,restoreId]);
      if (!picked) throw new MissingError('Revision not found for this brand.');
      snapshot.brands[brand]=picked.content.brands[brand];
    } else {
      if(prior?.brand===brand && JSON.stringify(prior.content.brands[brand])===JSON.stringify(draft.content)) return String(pointer.revision_id);
      snapshot.brands[brand]=draft.content;
    }
    prepareSnapshot(snapshot);
    await verifyMedia(db,brand,snapshot.brands[brand]);
    await checkMedia(snapshot);
    await db.execute('INSERT INTO cms_revisions (brand,content,actor_id,restored_from,release_id) VALUES (?,?,?,?,?)',
      [brand,JSON.stringify(snapshot),actor,restoreId||null,randomUUID()]);
    const {id}=await one(db,'SELECT CAST(LAST_INSERT_ID() AS CHAR) AS id');
    await db.execute('INSERT INTO cms_deploys (revision_id) VALUES (?)',[id]);
    await db.execute('UPDATE cms_publication SET revision_id=? WHERE id=1',[id]);
    if(restoreId) await db.execute('UPDATE cms_drafts SET content=?,version=version+1,updated_by=? WHERE brand=?',
      [JSON.stringify(snapshot.brands[brand]),actor,brand]);
    return id;
  });
}

export async function listRevisions(db,brand) {
  const [rows]=await db.execute('SELECT r.id,r.restored_from,r.created_at,s.email AS actor FROM cms_revisions r JOIN cms_staff s ON s.id=r.actor_id WHERE r.brand=? ORDER BY r.id DESC LIMIT 30',[brand]);
  return rows;
}

export async function publishedMedia(db,revision,brand,key) {
  const row=await one(db,'SELECT content FROM cms_revisions WHERE id=?',[revision]);
  if (!row || !keysOf(row.content).includes(key)) throw new MissingError('Photo not found in that revision.');
  return mediaFor(db,brand,key);
}
