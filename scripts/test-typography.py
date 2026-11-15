"""Keep each brand within its approved font pool across key page templates."""
import os
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright
BASE=os.getenv("TEST_BASE_URL","http://127.0.0.1:8080").rstrip("/")
WIDTHS=[int(w) for w in os.getenv("TEST_WIDTHS","1440,768,390,320").split(",")]
routes=['ceosuite/index.html','ceosuite/locations.html','ceosuite/office-services.html','ceosuite/services.html','ceosuite/careers.html','ceosuite/contact-us.html','ceosuite/compare-plans.html','ceosuite/frequently-asked-questions.html','ceosuite/location/axiata-tower.html','workwise/index.html','workwise/spaces.html','workwise/blogs.html','workwise/get-in-touch.html','workwise/why-choose-us.html','workwise/locations.html']
with sync_playwright() as pw:
 browser=pw.chromium.launch()
 for width in WIDTHS:
  page=browser.new_page(viewport={'width':width,'height':900},reduced_motion='reduce')
  page.route('https://**/*',lambda route:route.continue_() if urlsplit(route.request.url).netloc==urlsplit(BASE).netloc else route.abort())
  for route in routes:
   page.goto(BASE+'/'+route,wait_until='domcontentloaded')
   page.wait_for_timeout(200)
   page.evaluate('document.fonts.ready')
   page.wait_for_timeout(350)
   result=page.evaluate('''()=>{const bad=[];for(const el of document.querySelectorAll('body *')){if(![...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())||!el.getClientRects().length||getComputedStyle(el).visibility==='hidden')continue;const font=getComputedStyle(el).fontFamily.split(',')[0].replaceAll('"','');if(!['Inter','Arimo','Albert Sans'].includes(font))bad.push({tag:el.tagName,font,text:el.textContent.slice(0,40)});}return {bad,overflow:document.documentElement.scrollWidth>innerWidth+1}}''')
   assert not result['bad'],(route,width,result['bad'])
   assert not result['overflow'],(route,width,'overflow')
  print(f'PASS {width}px: {len(routes)} page templates, approved fonts and responsive bounds',flush=True)
  page.close()
 browser.close()
