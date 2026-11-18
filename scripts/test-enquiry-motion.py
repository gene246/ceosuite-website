import os
from playwright.sync_api import sync_playwright,expect
BASE=os.getenv('TEST_BASE_URL','http://127.0.0.1:8080')
with sync_playwright() as pw:
 b=pw.chromium.launch();p=b.new_page(viewport={'width':1440,'height':1000})
 p.route('https://**/*',lambda r:r.abort())
 p.goto(BASE+'/en-sg/contact-us/?type=serviceBooking#enquiry',wait_until='domcontentloaded')
 p.locator('.ef-motion-button').first.wait_for()
 assert p.locator('.ef-choice[aria-pressed]').count()==0
 for choice in p.locator('.ef-choice').all():
  assert choice.evaluate('(e)=>getComputedStyle(e).backgroundColor')=='rgb(246, 241, 233)'
 choice=p.locator('.ef-choice').first
 choice.hover(position={'x':18,'y':20})
 p.wait_for_function("getComputedStyle(document.querySelector('.ef-choice:hover .ef-motion-fill')).clipPath.startsWith('circle(150%')")
 assert choice.evaluate('(e)=>getComputedStyle(e).color')=='rgb(255, 255, 255)'
 assert choice.evaluate('(e)=>getComputedStyle(e).scale')=='1.015'
 assert choice.evaluate('(e)=>getComputedStyle(e.querySelector(".ef-motion-label")).scale')=='1.02'
 choice.click()
 p.wait_for_function("document.querySelector('#guided-enquiry').dataset.step==='cityChoice'")
 p.wait_for_function("!document.querySelector('.ef-departing')")
 p.locator('.ef-footer button').first.click()
 p.wait_for_function("!document.querySelector('.ef-departing')")
 assert p.locator('.ef-choice[aria-pressed]').count()==0
 for i in range(3):
  p.locator('.ef-body:not(.ef-departing) .ef-choice').first.click()
  p.wait_for_function("!document.querySelector('.ef-departing')")
 p.locator('#ef-name').fill('Motion Test')
 p.locator('.ef-footer .ef-primary').click()
 p.wait_for_function("!document.querySelector('.ef-departing')")
 for selector in ['.ef-review button','.ef-send button','.ef-footer button']:
  button=p.locator(selector).first;button.hover(position={'x':12,'y':15})
  p.wait_for_function("!!document.querySelector('.ef-motion-button:hover') && getComputedStyle(document.querySelector('.ef-motion-button:hover .ef-motion-fill')).clipPath.startsWith('circle(150%')")
  assert button.evaluate('(e)=>getComputedStyle(e).color')=='rgb(255, 255, 255)'
 p.locator('.ef-review button').first.click();p.wait_for_function("!document.querySelector('.ef-departing')")
 assert p.locator('.ef-choice[aria-pressed]').count()==0
 p.emulate_media(reduced_motion='reduce');p.set_viewport_size({'width':390,'height':844})
 p.locator('.ef-choice').first.click()
 assert p.locator('.ef-departing').count()==0
 assert not p.evaluate('document.documentElement.scrollWidth>innerWidth+1')
 print('PASS enquiry fill, scale, no preselection, next/back/edit and reduced motion')
 b.close()
