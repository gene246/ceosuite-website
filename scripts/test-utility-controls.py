import os
BASE=os.getenv('TEST_BASE_URL','http://localhost:8080')
from playwright.sync_api import sync_playwright
cases=[('/en-sg/office-services/','.service-tab-content.active a.bg-red','rgb(255, 255, 255)'),('/en-sg/frequently-asked-questions/','.faq-directory-search button',None),('/workwise/en-hk/faqs/','.faq-tab:not(.active)','rgb(255, 255, 255)'),('/workwise/en-hk/blogs/','.article-search-submit','rgb(255, 255, 255)'),('/workwise/en-hk/location/','.btn--navy','rgb(255, 255, 255)'),('/workwise/en-hk/spaces/','.ww-directory-enquire','rgb(255, 255, 255)')]
with sync_playwright() as pw:
 b=pw.chromium.launch();p=b.new_page(viewport={'width':1440,'height':1000});p.route('https://**/*',lambda r:r.abort());cdp=p.context.new_cdp_session(p);cdp.send('DOM.enable');cdp.send('CSS.enable')
 for path,sel,color in cases:
  p.goto(BASE+path,wait_until='domcontentloaded');e=p.locator(sel).first;e.wait_for();p.wait_for_timeout(400)
  e.evaluate('e=>e.dataset.motionTest="true"');root=cdp.send('DOM.getDocument')['root']['nodeId'];nid=cdp.send('DOM.querySelector',{'nodeId':root,'selector':'[data-motion-test="true"]'})['nodeId']
  if 'location/' in path:assert e.evaluate('(e)=>getComputedStyle(e).backgroundColor')=='rgb(41, 36, 106)'
  cdp.send('CSS.forcePseudoState',{'nodeId':nid,'forcedPseudoClasses':['hover']})
  p.wait_for_timeout(700)
  if color:assert e.evaluate('(e)=>getComputedStyle(e).color')==color,(path,'hover color')
  cdp.send('CSS.forcePseudoState',{'nodeId':nid,'forcedPseudoClasses':['hover','active']});p.wait_for_timeout(500)
  state=e.evaluate('(e)=>({scale:getComputedStyle(e).scale,transform:getComputedStyle(e).transform})')
  assert float(state['scale'])<1 if state['scale']!='none' else '0.97' in state['transform'],(path,state)
  print('PASS hover and press',path,flush=True)
 for path in ['/en-sg/','/workwise/en-hk/']:
  p.goto(BASE+path,wait_until='domcontentloaded');p.locator('button[aria-label="Open search"]').first.click();e=p.locator('.site-search-close');e.wait_for()
  e.hover();p.wait_for_function('getComputedStyle(document.querySelector(".site-search-close")).color==="rgb(255, 255, 255)"')
  assert e.evaluate('(e)=>getComputedStyle(e).scale')!='1'
  e.click();p.wait_for_function('!document.querySelector(".site-search").classList.contains("is-open")');print('PASS search hover and close',path,flush=True)
 b.close()
