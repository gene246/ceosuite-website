const languageCodes={fil:'tl','zh-Hans':'zh-CN','zh-Hant':'zh-TW'};

// MyMemory limits each segment to 500 UTF-8 bytes. Prefer word boundaries.
const encoder=new TextEncoder();
function segments(text) {
  const chunks=[];
  let chunk='';
  for(const word of text.split(/(\s+)/u)) {
    if(encoder.encode(chunk+word).length>500&&chunk.trim()) {chunks.push(chunk.trim());chunk='';}
    for(const char of word) {
      if(encoder.encode(char).length>500) {if(chunk.trim()) chunks.push(chunk.trim());chunk='';}
      chunk+=char;
    }
  }
  if(chunk.trim()) chunks.push(chunk.trim());
  return chunks;
}

export async function translateOfficeTexts(language,texts,fetcher=fetch) {
  const translated=[];
  for(const text of texts) {
    const parts=[];
    for(const segment of segments(text)) {
      const url=new URL('https://api.mymemory.translated.net/get');
      url.search=new URLSearchParams({q:segment,langpair:'en|'+(languageCodes[language]||language)});
      const response=await fetcher(url,{signal:AbortSignal.timeout(15000),redirect:'error',credentials:'omit',referrerPolicy:'no-referrer'});
      if(response.status===429) throw Error('MyMemory has reached its translation limit. Try later.');
      if(!response.ok) throw Error('MyMemory returned HTTP '+response.status+'.');
      const data=await response.json();
      if(Number(data.responseStatus)===429||data.quotaFinished===true) throw Error('MyMemory has reached its translation limit. Try later.');
      if(Number(data.responseStatus)!==200||!data.responseData?.translatedText?.trim()) throw Error('MyMemory did not return a translation.');
      parts.push(data.responseData.translatedText.trim());
    }
    translated.push(parts.join(' '));
  }
  return translated;
}
