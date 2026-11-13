let loading;
export function loadBasemap() {
  if(window.L)return Promise.resolve(window.L);
  if(loading)return loading;
  const base=new URL('../site-assets/prelive.ceosuite.com/wp-content/themes/ceo-suite/resources/leaflet/',import.meta.url);
  const css=document.createElement('link');css.rel='stylesheet';css.href=new URL('leaflet.css',base);document.head.append(css);
  loading=new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=new URL('leaflet.js',base);script.onload=()=>resolve(window.L);script.onerror=()=>{loading=null;reject(new Error('Basemap unavailable'));};document.head.append(script);});
  return loading;
}
