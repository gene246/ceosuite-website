import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {brands,emptyBrand,emptySnapshot,keyPattern,maxImageBytes,maxSnapshotBytes,stableContent,withOptionalCategories} from './snapshot.mjs';
import {ContentError} from './validate.mjs';

export function contentFile(brand) {
  if(!brands.includes(brand)) throw new ContentError('Unknown brand.');
  return 'content/'+brand+'.json';
}

export function photoFile(key) {
  if(!keyPattern.test(key)) throw new ContentError('Invalid photo key.');
  return 'content/photos/'+key;
}

export function decodeBrand(bytes) {
  return decodeBrandFile(bytes).content;
}

export function decodeBrandFile(bytes) {
  if(!bytes) return {content:emptyBrand(),hiddenVersions:[]};
  if(bytes.length>maxSnapshotBytes) throw new ContentError('Content file is too large.');
  let file;
  try {file=JSON.parse(bytes.toString('utf8'));}
  catch {throw new ContentError('Content file contains invalid JSON.');}
  if(!file||typeof file!=='object'||Array.isArray(file)) throw new ContentError('Content file must contain an object.');
  const {hiddenVersions=[],...content}=file;
  if(!Array.isArray(hiddenVersions)||hiddenVersions.length>500||hiddenVersions.some(sha=>typeof sha!=='string'||!/^[a-f0-9]{40}$/.test(sha))) {
    throw new ContentError('Content file contains invalid version history.');
  }
  return {content:withOptionalCategories(content),hiddenVersions};
}

export function photoType(key,bytes) {
  photoFile(key);
  if(bytes?.length && bytes.length<=maxImageBytes) {
    if(key.endsWith('.jpg') && bytes.subarray(0,3).equals(Buffer.from([255,216,255]))) return 'image/jpeg';
    if(key.endsWith('.png') && bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))) return 'image/png';
    if(key.endsWith('.webp') && bytes.toString('ascii',0,4)==='RIFF' && bytes.toString('ascii',8,12)==='WEBP') return 'image/webp';
  }
  throw new ContentError('Photo is missing, invalid or too large: '+key);
}

export function snapshotFor(contents) {
  const snapshot=emptySnapshot();
  snapshot.brands=contents;
  snapshot.revision=createHash('sha256').update(JSON.stringify(Object.fromEntries(Object.entries(contents).map(([brand,content])=>[brand,stableContent(content)])))).digest('hex');
  return snapshot;
}

export async function loadRepositoryContent(root) {
  let directory;
  try {
    directory=await fs.realpath(path.join(root,'content'));
  } catch(error) {
    if(error.code==='ENOENT') return null;
    throw error;
  }
  if(path.relative(await fs.realpath(root),directory)!=='content') throw new ContentError('Invalid content directory.');
  const read=async(file,max,optional=false)=>{
    try {
      const local=path.join(root,file);
      const actual=await fs.realpath(local);
      const expected=path.join(directory,file.slice('content/'.length));
      if(path.relative(expected,actual)) throw new ContentError('Invalid content file path.');
      const stat=await fs.stat(actual);
      if(!stat.isFile()||stat.size>max) throw new ContentError('Invalid content file size: '+file);
      return await fs.readFile(actual);
    } catch(error) {
      if(error.code==='ENOENT' && optional) return null;
      throw error;
    }
  };
  const sources=await Promise.all(brands.map(brand=>read(contentFile(brand),maxSnapshotBytes,true)));
  if(!sources.some(Boolean)) return null;
  const snapshot=snapshotFor(Object.fromEntries(brands.map((brand,i)=>[brand,decodeBrand(sources[i])])));
  return {snapshot,readMedia:async key=>{
    const bytes=await read(photoFile(key),maxImageBytes);
    photoType(key,bytes);
    return bytes;
  }};
}
