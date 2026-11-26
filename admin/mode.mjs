export function storageMode(env=process.env) {
  const mode=env.CMS_STORAGE_MODE??'github';
  if(mode!=='github'&&mode!=='disk') throw new Error('Set CMS_STORAGE_MODE to github or disk.');
  return mode;
}
