import path from 'node:path';
export function isPublicPath(value,locales=[]){
  const parts=value.replace(/\\/g,'/').split('/').filter(Boolean);
  const roots=new Set(['ceosuite','workwise','shared','mirror',...locales]);
  return !parts.some(part=>part.startsWith('.'))&&(!parts.length||(parts.length===1&&parts[0]==='index.html')||roots.has(parts[0]));
}
export function isPublicRealPath(root,file,locales=[]){
  const relative=path.relative(root,file);
  return !path.isAbsolute(relative)&&!relative.startsWith('..')&&isPublicPath(relative,locales);
}
