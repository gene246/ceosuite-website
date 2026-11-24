"""Collect official bilingual text pairs and route metadata without changing page layouts.

Only structurally corresponding text nodes are paired. Ambiguous translations are
omitted. Source snapshots stay in ignored docs/reports/localization; catalogs are editable.
"""
import concurrent.futures
import hashlib
import json
import re
from collections import defaultdict, Counter
from pathlib import Path
from urllib.parse import urlsplit, parse_qs, urljoin
from urllib.request import Request, urlopen
from lxml import html

ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT / 'docs/reports/localization/pages'
CACHE.mkdir(parents=True, exist_ok=True)
DATA = ROOT / 'shared/data/localization'
DATA.mkdir(parents=True, exist_ok=True)
ALIASES = {'ceosuite':{'location-listing':'locations'},'workwise':{'location-work-wise':'locations','space/coworking':'coworking','space/private-offices':'private-offices','space/presence-without-the-overhead':'virtual-office','space/spaces-for-collaboration-and-conversation':'meeting-room'}}
LOCALES = {'ceosuite':['en-sg','zh-sg','en-hk','zh-hk','en-cn','zh-cn','en-my','ms-my','en-kr','ko-kr','en-id','id-id','en-ph','fil-ph','en-th','th-th','en-vn','vi-vn','en-jp','ja-jp'], 'workwise':['en-hk','zh-hk','zh-cn','en-sg','en-th','en-vn','zh-hans']}
ERRORS=[]

def norm(value):
    return ' '.join(value.split())

def fetch(url):
    file = CACHE / (hashlib.sha256(url.encode()).hexdigest()[:24]+'.html')
    if file.exists():
        return html.fromstring(file.read_text(encoding='utf-8'))
    try:
        with urlopen(Request(url,headers={'User-Agent':'Mozilla/5.0'}),timeout=25) as r:
            if urlsplit(r.url).path.rstrip('/') != urlsplit(url).path.rstrip('/'):
                ERRORS.append({'url':url,'reason':'Redirected to '+r.url})
                return None
            text=r.read().decode('utf-8',errors='replace')
        file.write_text(text,encoding='utf-8')
        return html.fromstring(text)
    except Exception as e:
        ERRORS.append({'url':url,'reason':str(e)})
        return None

def routes():
    manifest=json.loads((ROOT/'mirror/_manifest.json').read_text(encoding='utf8'))
    result={brand:{} for brand in LOCALES}
    for brand, locale in [('ceosuite','en-sg'),('workwise','workwise/en-hk')]:
        prefix='prelive.ceosuite.com/'+locale+'/'
        for url, entry in manifest.items():
            file=entry['file']
            if entry['kind']!='page' or not file.startswith(prefix): continue
            sub=file[len(prefix):]
            parent, _, leaf=sub.rpartition('/')
            if leaf.startswith('index--'): internal=sub
            elif leaf=='index.html': internal=ALIASES[brand].get(parent,parent)+'.html' if parent else 'index.html'
            else: continue
            if not (ROOT/brand/internal).is_file(): continue
            parsed=urlsplit(url)
            slug=parsed.path.split('/'+locale+'/',1)[-1].strip('/')
            query=parsed.query
            result[brand][internal]={'slug':slug,'query':query,'source':'https://www.ceosuite.com'+parsed.path+('?' + query if query else '')}
        for file in (ROOT/brand).rglob('*.html'):
            internal=file.relative_to(ROOT/brand).as_posix()
            if internal in result[brand]: continue
            if any(x in internal.split('/') for x in ['assets','node_modules']):continue
            slug='' if internal=='index.html' else internal.removesuffix('.html')
            result[brand][internal]={'slug':slug,'query':'','source':None}
    for internal,row in result['ceosuite'].items():
        if not row['query'].startswith('ceo_loc='):continue
        doc=html.fromstring((ROOT/'ceosuite'/internal).read_text(encoding='utf8'))
        def text(selector):
            found=doc.cssselect(selector)
            return norm(found[0].text_content()) if found else ''
        picture=doc.cssselect('.js-hero-image')[0]
        email=doc.cssselect('.js-hero-contact a[href^="mailto:"]')
        row['hero']={'city':text('.js-hero-subtitle'),'title':text('.js-hero-title'),'image':urlsplit(urljoin('http://local/ceosuite/'+internal,picture.get('src'))).path,'email':email[0].get('href') if email else ''}
    return result

def text_nodes(doc):
    result={}
    # Pair within stable content blocks; region controls and scripts are excluded.
    for scope in doc.xpath('//header[not(ancestor::header)] | //main | //footer'):
        blocks=list(scope) if scope.tag=='main' else [scope]
        for index, block in enumerate(blocks):
            if not isinstance(block.tag,str):continue
            block_key=scope.tag+':'+(block.get('class','').split(' ')[0] if scope.tag=='main' else '')
            rootpath=block.getroottree().getpath(block)
            for node in block.iter():
                if not isinstance(node.tag,str) or node.tag in ['script','style','svg','noscript']:continue
                if any(a.tag in ['script','style','svg','noscript'] for a in node.iterancestors()):continue
                path=node.getroottree().getpath(node)[len(rootpath):]
                signature=tuple((a.tag,a.get('class','').split(' ')[0]) for a in [node,*list(node.iterancestors())[:2]])
                for key,value in [('text',node.text),('tail',node.tail),('placeholder',node.get('placeholder')),('aria-label',node.get('aria-label'))]:
                    value=norm(value or '')
                    if len(value)<2 or not any(c.isalpha() for c in value) or '<' in value:continue
                    if key=='tail' and node.tag in ['script','style']:continue
                    result[(block_key,path,key)]=(value,signature)
    return result

def valid_script(locale,text):
    language=locale.split('-')[0]
    for script,pattern in [('th',r'[\u0e00-\u0e7f]'),('ko',r'[\uac00-\ud7af]'),('ja',r'[\u3040-\u30ff]')]:
        if language!=script and re.search(pattern,text):return False
    if language in ['zh','ko','ja','th']:
        required={'zh':r'[\u3400-\u9fff]','ko':r'[\uac00-\ud7af]','ja':r'[\u3040-\u30ff\u3400-\u9fff]','th':r'[\u0e00-\u0e7f]'}[language]
        if not re.search(required,text):return False
    return True

def collect_page(item):
    brand, internal, row=item
    if not row['source']:return []
    english=fetch(row['source'])
    if english is None:return []
    source_nodes=text_nodes(english)
    alternates={e.get('hreflang'):e.get('href') for e in english.xpath('//link[@hreflang]')}
    results=[]
    for locale in LOCALES[brand]:
        if locale.startswith('en-'):continue
        url=alternates.get(locale)
        if not url:continue
        # Some old posts advertise the homepage as an alternate; do not pair it.
        if row['slug'] and not urlsplit(url).path.strip('/').split('/')[-1] == row['slug'].split('/')[-1]:continue
        if row['query']:url=url.split('?',1)[0]+'?'+row['query']
        target=fetch(url)
        if target is None:continue
        target_nodes=text_nodes(target)
        pairs=[]
        for key,(value,signature) in source_nodes.items():
            other=target_nodes.get(key)
            if not other or other[1]!=signature:continue
            translated=other[0]
            if translated==value:continue
            if not valid_script(locale,translated):continue
            # Prices, contacts, URLs and numerical claims are data, not translations.
            if re.search(r'https?://|@|\d',value+translated):continue
            pairs.append((value,translated))
        results.append((brand,locale,internal,url,pairs))
    return results

if __name__=='__main__':
    mapping=routes()
    (DATA/'routes.json').write_text(json.dumps(mapping,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
    votes=defaultdict(lambda:defaultdict(Counter))
    sources=defaultdict(list)
    page_messages=defaultdict(dict)
    jobs=[(b,p,r) for b,rows in mapping.items() for p,r in rows.items() if r['source']]
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
        for i,results in enumerate(pool.map(collect_page,jobs)):
            for brand,locale,page,url,pairs in results:
                key=(brand,locale)
                sources[key].append({'page':page,'url':url,'pairs':len(pairs)})
                page_votes=defaultdict(Counter)
                for a,b in pairs:
                    votes[key][a][b]+=1
                    page_votes[a][b]+=1
                page_messages[key][page]={a:next(iter(b)) for a,b in page_votes.items() if len(b)==1}
            if (i+1)%10==0:print(f'Collected {i+1}/{len(jobs)} source pages',flush=True)
    for (brand,locale),rows in votes.items():
        messages={text:next(iter(options)) for text,options in rows.items() if len(options)==1}
        payload={'locale':locale,'brand':brand,'source':'https://www.ceosuite.com/','messages':messages,'pageMessages':page_messages[(brand,locale)],'pages':sources[(brand,locale)]}
        (DATA/f'{brand}-{locale}.json').write_text(json.dumps(payload,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
        print(brand,locale,len(messages),'unambiguous official text pairs')
    (ROOT/'docs/reports/localization/collection-errors.json').write_text(json.dumps(ERRORS,indent=2),encoding='utf8')
    print('Source gaps:',len(ERRORS))
