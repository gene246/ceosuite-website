export function marketLanguageScript(language, region) {
  // Older markets use zh for the region's existing Chinese edition.
  if (language==='zh') return ['hk','mo','tw'].includes(region)?'zh-hant':'zh-hans';
  return language;
}

export function marketLanguageOptions(languages, region, preferred) {
  const options=new Map();
  for (const language of languages) {
    const script=marketLanguageScript(language,region);
    if (!options.has(script)||language===preferred) options.set(script,language);
  }
  return [...options.values()];
}
