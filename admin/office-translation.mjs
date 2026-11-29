const languageCodes={fil:'tl','zh-Hans':'zh-CN','zh-Hant':'zh-TW'};

// MyMemory limits each segment to 500 UTF-8 bytes. Prefer word boundaries.
function segments(text) {
  const chunks=[];
  let chunk='';
  for(const word of text.split(/(\s+)/u)) {
    if(Buffer.byteLength(chunk+word)>500&&chunk.trim()) {chunks.push(chunk.trim());chunk='';}
    for(const char of word) {
      if(Buffer.byteLength(chunk+char)>500) {if(chunk.trim()) chunks.push(chunk.trim());chunk='';}
      chunk+=char;
    }
  }
  if(chunk.trim()) chunks.push(chunk.trim());
  return chunks;
}

export async function translateOfficeTexts(language,texts,fetcher) {
  const translated=[];
  for(const text of texts) {
    const parts=[];
    for(const segment of segments(text)) {
      const url=new URL('https://api.mymemory.translated.net/get');
      url.search=new URLSearchParams({q:segment,langpair:'en|'+(languageCodes[language]||language)});
      const response=await fetcher(url,{signal:AbortSignal.timeout(15000),redirect:'error'});
      if(!response.ok) throw Error('Translation unavailable');
      const data=await response.json();
      if(Number(data.responseStatus)!==200||data.quotaFinished||!data.responseData?.translatedText?.trim()) throw Error('Translation unavailable');
      parts.push(data.responseData.translatedText.trim());
    }
    translated.push(parts.join(' '));
  }
  return translated;
}
