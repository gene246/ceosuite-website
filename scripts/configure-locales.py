"""Extract editable regional settings and local contact artwork from the audited public pages."""
import json
from pathlib import Path
from urllib.request import urlopen, Request
from lxml import html

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'shared/data/localization'
ASSETS=ROOT/'shared/assets/regional'
OUT.mkdir(parents=True,exist_ok=True)
ASSETS.mkdir(parents=True,exist_ok=True)
REGIONS=[('sg','Singapore','en-sg','zh-sg','简体中文'),('hk','Hong Kong','en-hk','zh-hk','繁體中文'),('kr','South Korea','ko-kr','ko-kr','한국어'),('my','Malaysia','en-my','ms-my','Bahasa Melayu'),('id','Indonesia','id-id','id-id','Bahasa Indonesia'),('ph','Philippines','en-ph','fil-ph','Filipino'),('th','Thailand','th-th','th-th','ไทย'),('vn','Vietnam','vi-vn','vi-vn','Tiếng Việt'),('cn','China','zh-cn','zh-cn','简体中文'),('jp','Japan','ja-jp','ja-jp','日本語')]

def asset(url,name):
    file=ASSETS/name
    if not file.exists():
        with urlopen(Request(url,headers={'User-Agent':'Mozilla/5.0'}),timeout=30) as response:file.write_bytes(response.read())
    return '/shared/assets/regional/'+name

def read(brand,locale):
    return html.fromstring((ROOT/f'docs/reports/localization/{brand}-{locale}.html').read_text(encoding='utf8'))

config={'verifiedAt':'2026-11-17','ceosuite':{'defaultLocale':'en-sg','regions':[],'locales':{}},'workwise':{'defaultLocale':'zh-hk','regions':[],'locales':{}}}
for code,name,default,native,label in REGIONS:
    doc=read('ceosuite','en-'+code)
    images=doc.xpath('//header//img')
    flag=next(i.get('src') for i in images if i.get('alt')==name)
    region={'code':code,'name':name,'flag':asset(flag,code+'.svg'),'defaultLocale':default,'locales':['en-'+code,native]}
    config['ceosuite']['regions'].append(region)
    for locale in region['locales']:
        doc=read('ceosuite',locale)
        phone=doc.xpath('//a[starts-with(@href,"tel:")]')[0]
        channels=[]
        whatsapp=doc.xpath('//a[contains(@class,"footer-whatsapp-btn")]')
        if whatsapp:channels.append({'label':'WhatsApp','href':whatsapp[0].get('href'),'icon':'whatsapp'})
        for popup in doc.xpath('//*[contains(concat(" ",normalize-space(@class)," ")," sidebar-qr-popup-container ")]'):
            icon=popup.xpath('./button//img')[0]
            service={'line':'Line','wechat':'WeChat','kakaotalk':'Kakao Talk'}[icon.get('alt')]
            qr=next(i.get('src') for i in popup.xpath('.//div//img') if '/uploads/' in i.get('src',''))
            qrname=icon.get('alt')+'-qr'+Path(qr).suffix
            channel={'label':service,'icon':asset(icon.get('src'),icon.get('alt')+'.svg'),'qr':asset(qr,qrname)}
            copy=popup.xpath('.//*[@data-copy]')
            if copy:channel['account']=copy[0].get('data-copy')
            channels.append(channel)
        config['ceosuite']['locales'][locale]={'region':code,'label':'English' if locale.startswith('en-') else label,'shortLabel':locale.split('-')[0].upper(),'phone':'tel:+'+''.join(char for char in phone.get('href') if char.isdigit()),'phoneLabel':' '.join(phone.text_content().split()),'channels':channels,'source':'https://www.ceosuite.com/'+locale+'/'}

for code in ['hk','sg']:
    region=dict(next(r for r in config['ceosuite']['regions'] if r['code']==code))
    region['locales']=['zh-hk','en-hk'] if code=='hk' else ['en-sg']
    region['defaultLocale']=region['locales'][0]
    config['workwise']['regions'].append(region)
for locale in ['en-hk','zh-hk','en-sg','zh-cn','zh-hans','en-th','en-vn']:
    code='hk' if locale=='zh-hans' else locale[-2:]
    parent=config['ceosuite']['locales']['en-'+code]
    doc=read('workwise',locale)
    links=doc.xpath('//a[starts-with(@href,"https://wa.me/")]')
    config['workwise']['locales'][locale]={'region':code,'label':'English' if locale.startswith('en-') else ('繁體中文' if locale=='zh-hk' else '简体中文'),'shortLabel':'EN' if locale.startswith('en-') else 'ZH','phone':'tel:+85267953268' if code=='hk' else parent['phone'],'phoneLabel':'+852 6795 3268' if code=='hk' else parent['phoneLabel'],'phoneSource':'Work Wise Hong Kong office directory' if code=='hk' else 'CEO SUITE regional team (Work Wise publishes no regional phone)','channels':[{'label':'WhatsApp','href':links[-1].get('href'),'icon':'whatsapp'}] if links else [],'source':'https://www.ceosuite.com/workwise/'+locale+'/'}
(OUT/'regions.json').write_text(json.dumps(config,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
print('Saved regional controls, official contacts, flags and QR artwork.')
