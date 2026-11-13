"""Cache exterior photography from the company's location directory.

Source pages and individual image URLs are recorded alongside the assets.
Downloads are skipped when the local asset already exists.
"""
import json
import re
import urllib.request
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
DEST=ROOT/'shared'/'img'/'office-exteriors'
SOURCE='https://ceosuite.vn/wp-content/uploads/'
PHOTOS={
    'Centennial Tower':'2023/01/Centennial-Tower_16Jan.jpg',
    'Kyobo Building':'2017/10/Seoul-Kyobo-Building-Featured.jpg',
    'K11 Atelier Victoria Dockside':'2019/04/CEOSUITE_Victoria_Dockside_K11_Atelier_by_Hong_Kong_Victoria_Harbour-2.jpg',
    'One Pacific Place':'2017/10/Jakarta-One-Pacific-Place-Featured.jpg',
    'Indonesia Stock Exchange':'2017/10/Jakarta-IDX-Stock-Exchange-Building-Featured.jpg',
    'AXA Tower':'2017/10/Jakarta-AXA-Tower-Featured.jpg',
    'Sahid Sudirman Center':'2017/10/jakarta-sahid-sudirman-centre-building.jpg',
    'LKG Tower':'2017/10/Manila-LKG-Tower.jpg',
    'Menara Maxis':'2017/10/Kuala-Lumpur-Menara-Maxis-1.jpg',
    'Q Sentral':'2017/10/Kuala-Lumpur-Q-Sentral-Featured.jpg',
    'Axiata Tower':'2017/10/Kuala-Lumpur-Axiata-Tower-Featured.jpg',
    'Athenee Tower':'2017/10/Bangkok-Athenee-Tower-Building.jpg',
    'Shanghai World Financial':'2017/10/Shanghai-World-Financial-Center-Featured.jpg',
    'Lujiazui Finance Plaza':'2018/05/Shanghai-Lujiazui-Finance-Plaza.jpg',
    'Hyundai I-Park Tower':'https://libeskind.com/wp-content/uploads/1-c-kim-yong-wong-1140x650.jpg',
}

if __name__=='__main__':
    DEST.mkdir(parents=True,exist_ok=True)
    manifest={}
    for name,path in PHOTOS.items():
        url=path if path.startswith('https:') else SOURCE+path
        filename=re.sub(r'[^a-z0-9]+','-',name.lower())+('.webp' if name=='Hyundai I-Park Tower' else '.jpg')
        target=DEST/filename
        if not target.exists():
            req=urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0 (CEO SUITE local website development)'})
            with urllib.request.urlopen(req,timeout=30) as response:
                content=response.read()
            if not (content.startswith(b'\xff\xd8') or (content[:4]==b'RIFF' and content[8:12]==b'WEBP')):raise ValueError('Expected JPEG or WebP: '+url)
            target.write_bytes(content)
        manifest[name]={'image':'../shared/img/office-exteriors/'+filename,'source':url,'sourcePage':'https://libeskind.com/work/tangent-facade-design-for-the-hyundai-development-company/' if name=='Hyundai I-Park Tower' else 'https://ceosuite.vn/locations/','credit':'Kim Yong Kwan / Studio Libeskind' if name=='Hyundai I-Park Tower' else 'CEO SUITE'}
        print(name,flush=True)
    (ROOT/'shared'/'data'/'office-photo-sources.json').write_text(json.dumps(manifest,indent=2)+'\n',encoding='utf-8')
