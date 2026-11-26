import sharp from 'sharp';
import {randomUUID} from 'node:crypto';
import {maxImageBytes} from '../scripts/cms/snapshot.mjs';
import {ContentError} from '../scripts/cms/validate.mjs';

const formats={jpeg:['jpg','image/jpeg'],png:['png','image/png'],webp:['webp','image/webp']};

export async function validateImage(brand, input) {
  try {
    if(!Buffer.isBuffer(input)||!input.length||input.length>maxImageBytes) throw new Error();
    const decoder=sharp(input,{failOn:'warning',limitInputPixels:30000000});
    const metadata=await decoder.metadata();
    const [ext,type]=formats[metadata.format];
    if (metadata.pages>1) throw new Error();
    // Decode and re-encode to reject truncated images and remove metadata.
    const bytes=await decoder.rotate().toFormat(metadata.format).toBuffer();
    if(bytes.length>maxImageBytes) throw new Error();
    return {key:brand+'/'+randomUUID()+'.'+ext,type,bytes};
  } catch {
    throw new ContentError('Upload a valid JPEG, PNG or WebP photo up to 8 MiB and 30 megapixels.');
  }
}

export function stagePhotos() {
  const entries=new Map();
  let size=0;
  const remove=key=>{
    if(entries.has(key)) size-=entries.get(key).bytes.length;
    entries.delete(key);
  };
  const cleanup=setInterval(()=>{
    for(const [key,entry] of entries) if(entry.expires<=Date.now()) remove(key);
  },60000);
  cleanup.unref();
  return {
    put(photo) {
      if(size+photo.bytes.length>48*1024*1024)
        throw Object.assign(new Error('Photo capacity is busy. Save existing uploads or try again later.'),{status:503});
      size+=photo.bytes.length;
      entries.set(photo.key,{...photo,expires:Date.now()+30*60000});
    },
    get(key) {
      const entry=entries.get(key);
      if(entry?.expires>Date.now()) return entry;
      remove(key);
    },
    delete:remove,
    close() {clearInterval(cleanup);entries.clear();},
  };
}
