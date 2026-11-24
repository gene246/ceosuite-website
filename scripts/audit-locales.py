"""Refresh public source evidence for locale routing; no form submission or translation service."""
import concurrent.futures
import json
from pathlib import Path
from urllib.request import Request, urlopen
from lxml import html

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'docs/reports/localization'
OUT.mkdir(parents=True, exist_ok=True)
CEO = ['en-sg','zh-sg','en-hk','zh-hk','en-cn','zh-cn','en-my','ms-my','en-kr','ko-kr','en-id','id-id','en-ph','fil-ph','en-th','th-th','en-vn','vi-vn','en-jp','ja-jp']
WISE = ['en-hk','zh-hk','zh-cn','en-sg','en-th','en-vn','zh-hans']

def fetch(item):
    brand, locale = item
    url = 'https://www.ceosuite.com/' + ('workwise/' if brand == 'workwise' else '') + locale + '/'
    target = OUT / f'{brand}-{locale}.html'
    try:
        with urlopen(Request(url, headers={'User-Agent':'Mozilla/5.0'}), timeout=45) as response:
            source = response.read().decode('utf-8', errors='replace')
            final = response.url
        target.write_text(source, encoding='utf-8')
        doc = html.fromstring(source)
        links = [{'text':' '.join(a.text_content().split())[:90], 'url':a.get('href')} for a in doc.xpath('//a[@href]')]
        social = [a for a in links if any(k in a['url'].lower() for k in ['tel:', 'wa.me','line.me','kakao','wechat','zalo'])]
        qr = [{'src':i.get('src'), 'alt':i.get('alt')} for i in doc.xpath('//img') if any(k in (i.get('src','')+' '+i.get('alt','')).lower() for k in ['qr','kakao','wechat','line'])]
        langs = {i.get('hreflang'):i.get('href') for i in doc.xpath('//link[@hreflang]')}
        headers = [' '.join(e.text_content().split()) for e in doc.xpath('//h1 | //h2')][:8]
        return {'brand':brand,'locale':locale,'url':url,'final':final,'languages':langs,'contacts':social,'qr':qr,'headings':headers}
    except Exception as error:
        return {'brand':brand,'locale':locale,'url':url,'error':str(error)}

if __name__ == '__main__':
    with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
        results = list(pool.map(fetch, [('ceosuite',x) for x in CEO]+[('workwise',x) for x in WISE]))
    (OUT/'audit.json').write_text(json.dumps(results, ensure_ascii=False, indent=2), encoding='utf-8')
    for row in results:
        print(row['brand'], row['locale'], row.get('error',row['final']), sorted(set(c['url'] for c in row.get('contacts',[]))))
