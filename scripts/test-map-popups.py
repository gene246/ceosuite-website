"""Every city and office callout stays adjacent to its pin on desktop and mobile."""
import os
from playwright.sync_api import sync_playwright, expect

BASE=os.environ.get('TEST_BASE_URL','http://127.0.0.1:8080').rstrip('/')

GEOMETRY='''() => {
 const popup=document.querySelector('.atlas-building-popup:not([hidden])');
 const pin=document.querySelector('.atlas-building-pin[aria-expanded="true"]');
 const host=document.querySelector('.atlas-plan');
 const p=popup.getBoundingClientRect(),a=pin.getBoundingClientRect(),b=host.getBoundingClientRect();
 const x=a.x+a.width/2,y=a.y+a.height/2,s=popup.dataset.side;
 const tip=getComputedStyle(popup,'::after'),style=getComputedStyle(popup);
 const error=(s==='top'||s==='bottom')?Math.abs(p.left+parseFloat(style.getPropertyValue('--popup-tip-x'))-x):Math.abs(p.top+parseFloat(style.getPropertyValue('--popup-tip-y'))-y);
 const gap=s==='top'?y-p.bottom:s==='bottom'?p.top-y:s==='left'?x-p.right:p.left-x;
 return {side:s,gap,error,inside:p.left>=b.left-1&&p.right<=b.right+1&&p.top>=b.top-1&&p.bottom<=b.bottom+1,
   pointer:tip.content!=='none'&&style.overflow==='visible',flow:!!popup.querySelector('.ceo-button--flow'),
   name:pin.getAttribute('aria-label'),height:p.height,offset:popup.offsetHeight,inline:popup.getAttribute('style'),content:popup.querySelector('.atlas-popup-content').getAttribute('style'),transform:style.transform,translate:style.translate};
}'''

with sync_playwright() as p:
 browser=p.chromium.launch()
 for width in (() if os.environ.get('DIRECTORY_ONLY') else (320,390,768,1440)):
  page=browser.new_page(viewport={'width':width,'height':900},reduced_motion='reduce')
  errors=[]
  page.on('pageerror',lambda error:errors.append(str(error)))
  page.goto(BASE+'/en-sg/')
  page.locator('.atlas-filter summary').wait_for()
  cities=page.locator('.atlas-choices button').all_text_contents()[1:]
  checked=0
  for city in cities:
   page.locator('.atlas-filter summary').click()
   page.locator('.atlas-choices button').get_by_text(city,exact=True).click()
   expect(page.locator('.office-atlas')).to_have_attribute('data-phase','details')
   pins=page.locator('.atlas-building-pin')
   for i in range(pins.count()):
    pins.nth(i).focus()
    expect(page.locator('.atlas-popup-action')).to_have_class(__import__('re').compile('ceo-button--flow'))
    try:
     page.wait_for_function('() => { const r=('+GEOMETRY+')(); return r.inside && Math.abs(r.gap-24)<2 && r.error<2; }', timeout=5000)
    except Exception:
     print('FAILED',width,city,page.evaluate(GEOMETRY),flush=True)
     raise
    result=page.evaluate(GEOMETRY)
    assert result['inside'] and result['pointer'] and result['flow'],(width,city,result)
    assert abs(result['gap']-24)<2 and result['error']<2,(width,city,result)
    checked+=1
   page.locator('.atlas-popup-close').click()
   expect(page.locator('.atlas-building-popup')).to_be_hidden()
  assert not errors,errors
  print('PASS',width,len(cities),'cities',checked,'office popups',flush=True)
  page.close()
 # The separate Leaflet directory uses the same button and must retain its tip.
 if os.environ.get('DIRECTORY_ONLY'):
  page=browser.new_page()
  page.goto(BASE+'/en-sg/')
  page.locator('.atlas-filter summary').wait_for()
  cities=page.locator('.atlas-choices button').all_text_contents()[1:]
  page.close()
 for width in (390,1440):
  page=browser.new_page(viewport={'width':width,'height':900},reduced_motion='reduce')
  checked=0
  for city in cities:
   slug=city.lower().replace(' ','-')
   page.goto(BASE+'/en-sg/location-listing/?ceo_loc='+slug)
   page.locator('.ceo-leaflet-marker-wrap').first.wait_for(state='attached')
   toggle=page.get_by_role('button',name='Show map',exact=True)
   if toggle.is_visible(): toggle.click()
   for marker in page.locator('.ceo-leaflet-marker-wrap').all():
    marker.focus()
    expect(page.locator('.ceo-leaflet-popup')).to_have_count(1)
    expect(page.locator('.ceo-leaflet-popup .ceo-button--flow')).to_be_visible()
    page.wait_for_timeout(100)
    result=page.evaluate('''() => {
     const popup=document.querySelector('.ceo-leaflet-popup'),map=document.querySelector('.js-ceo-location-map');
     const p=popup.getBoundingClientRect(),b=map.getBoundingClientRect(),a=document.activeElement.getBoundingClientRect();
     return {inside:p.left>=b.left-1&&p.right<=b.right+1&&p.top>=b.top-1&&p.bottom<=b.bottom+1,
       near:Math.min(Math.abs(p.left-a.right),Math.abs(p.right-a.left),Math.abs(p.top-a.bottom),Math.abs(p.bottom-a.top))<50};
    }''')
    assert result['inside'] and result['near'],(width,city,result)
    checked+=1
  print('PASS directory',width,len(cities),'cities',checked,'popups',flush=True)
  page.close()
 browser.close()
