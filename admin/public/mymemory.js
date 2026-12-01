const languageCodes={fil:'tl','zh-Hans':'zh-CN','zh-Hant':'zh-TW'};

// MyMemory limits each segment to 500 UTF-8 bytes. Prefer word boundaries.
const encoder=new TextEncoder();
function segments(text) {
  const limit=500;
  const chunks=[];
  let chunk='',bytes=0,joiner='';
  function flush(nextJoiner='') {
    if(chunk) chunks.push({text:chunk,joiner});
    chunk='';
    bytes=0;
    joiner=nextJoiner;
  }

  for(const [,space,word] of text.trim().matchAll(/(\s*)(\S+)/gu)) {
    const wordBytes=encoder.encode(word).length;
    const spaceBytes=encoder.encode(space).length;
    if(bytes&&bytes+spaceBytes+wordBytes>limit) flush(space);
    if(bytes) {
      chunk+=space;
      bytes+=spaceBytes;
    }
    if(wordBytes<=limit) {
      chunk+=word;
      bytes+=wordBytes;
      continue;
    }
    for(const character of word) {
      const size=encoder.encode(character).length;
      if(bytes+size>limit) flush();
      chunk+=character;
      bytes+=size;
    }
  }
  flush();
  return chunks;
}

export async function translateOfficeTexts(language,texts,fetcher=fetch) {
  const translated=[];
  for(const text of texts) {
    const parts=[];
    for(const {text:segment,joiner} of segments(text)) {
      const url=new URL('https://api.mymemory.translated.net/get');
      url.search=new URLSearchParams({q:segment,langpair:'en|'+(languageCodes[language]||language)});
      const response=await fetcher(url,{signal:AbortSignal.timeout(15000),redirect:'error',credentials:'omit',referrerPolicy:'no-referrer'});
      if(response.status===429) throw Error('MyMemory has reached its translation limit. Try later.');
      if(!response.ok) throw Error('MyMemory returned HTTP '+response.status+'.');
      const data=await response.json();
      if(Number(data.responseStatus)===429||data.quotaFinished===true) throw Error('MyMemory has reached its translation limit. Try later.');
      if(Number(data.responseStatus)!==200||!data.responseData?.translatedText?.trim()) throw Error('MyMemory did not return a translation.');
      parts.push(joiner+data.responseData.translatedText.trim());
    }
    translated.push(parts.join(''));
  }
  return translated;
}
