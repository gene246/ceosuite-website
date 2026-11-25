import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import sharp from 'sharp';
import {createHash,randomUUID} from 'node:crypto';
import {S3Client,GetObjectCommand,PutObjectCommand} from '@aws-sdk/client-s3';
import {maxImageBytes,keyPattern} from '../scripts/cms/snapshot.mjs';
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
    return {key:brand+'/'+randomUUID()+'.'+ext,type,bytes,sha:createHash('sha256').update(bytes).digest('hex')};
  } catch {
    throw new ContentError('Upload a valid JPEG, PNG or WebP photo up to 8 MiB and 30 megapixels.');
  }
}

export function createStorage(env=process.env) {
  const kind=env.CMS_MEDIA_DRIVER||'local';
  if (kind==='local' && !env.RENDER) {
    const root=path.resolve(env.CMS_MEDIA_DIR||fileURLToPath(new URL('./local-media/',import.meta.url)));
    const file=key=>{
      if(!keyPattern.test(key)) throw new Error('Invalid image key.');
      return path.join(root,key);
    };
    return {
      async put(image) {
        const dest=file(image.key);
        await fs.mkdir(path.dirname(dest),{recursive:true});
        await fs.writeFile(dest,image.bytes,{flag:'wx'});
      },
      get:key=>fs.readFile(file(key)),
    };
  }
  const {CMS_R2_ENDPOINT:endpoint,CMS_R2_BUCKET:Bucket,CMS_R2_ACCESS_KEY_ID:accessKeyId,CMS_R2_SECRET_ACCESS_KEY:secretAccessKey}=env;
  if (kind!=='r2'||!endpoint||!Bucket||!accessKeyId||!secretAccessKey||
      !/^https:\/\/[a-f0-9]+(?:\.(?:eu|fedramp))?\.r2\.cloudflarestorage\.com\/?$/.test(endpoint)) {
    throw new Error('Set the private Cloudflare R2 bucket configuration.');
  }
  const client=new S3Client({endpoint,region:'auto',forcePathStyle:true,
    requestChecksumCalculation:'WHEN_REQUIRED',responseChecksumValidation:'WHEN_REQUIRED',
    credentials:{accessKeyId,secretAccessKey}});
  return {
    put:image=>client.send(new PutObjectCommand({Bucket,Key:image.key,Body:image.bytes,ContentType:image.type}),{abortSignal:AbortSignal.timeout(20000)}),
    async get(key) {
      if(!keyPattern.test(key)) throw new Error('Invalid image key.');
      const object=await client.send(new GetObjectCommand({Bucket,Key:key}),{abortSignal:AbortSignal.timeout(20000)});
      if(!object.ContentLength||object.ContentLength>maxImageBytes) {
        object.Body?.destroy();
        throw new Error('Invalid stored photo size.');
      }
      const chunks=[];
      let total=0;
      for await(const chunk of object.Body) {
        total+=chunk.length;
        if(total>maxImageBytes) throw new Error('Invalid stored photo size.');
        chunks.push(chunk);
      }
      return Buffer.concat(chunks,total);
    },
  };
}
