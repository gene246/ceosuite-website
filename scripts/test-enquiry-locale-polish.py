"""Verify the shared enquiry styling and review actions across every CEO SUITE locale."""
import os
from playwright.sync_api import sync_playwright,expect
BASE=os.getenv('TEST_BASE_URL','http://127.0.0.1:8080').rstrip('/')
LOCALES=['en-sg','zh-sg','en-hk','zh-hk','en-cn','zh-cn','en-my','ms-my','en-kr','ko-kr','en-id','id-id','en-ph','fil-ph','en-th','th-th','en-vn','vi-vn','en-jp','ja-jp']
with sync_playwright() as pw:
 browser=pw.chromium.launch()
 context=browser.new_context(reduced_motion='reduce')
 context.route('https://**/*',lambda r:r.abort())
 page=context.new_page()
 for index,locale in enumerate(LOCALES):
  page.set_viewport_size({'width':390 if index%2 else 1440,'height':900})
  page.goto(f'{BASE}/{locale}/contact-us/?type=serviceBooking#enquiry',wait_until='domcontentloaded')
  page.wait_for_function("document.documentElement.dataset.localeReady==='true'")
  expect(page.locator('.ef-eyebrow')).to_have_count(0)
  assert page.locator('.ef-choice').first.evaluate('(e)=>getComputedStyle(e).backgroundColor')=='rgb(246, 241, 233)'
  page.locator('.ef-choice').first.click()
  groups=page.locator('.ef-state-column').evaluate_all('(es)=>es.map(e=>[...e.querySelectorAll("button")].map(b=>b.dataset.value))')
  assert groups==[['Singapore','Beijing','Hangzhou','Shanghai','Hong Kong','Jakarta'],['Kuala Lumpur','Manila','Seoul','Bangkok','Hanoi','Ho Chi Minh City']],(locale,groups)
  assert page.locator('.ef-country-group').first.evaluate('(e)=>getComputedStyle(e).backgroundColor')=='rgba(0, 0, 0, 0)'
  page.locator('.ef-choice').first.click()
  page.locator('.ef-choice').first.click()
  assert page.locator('[data-field=name]').bounding_box()['y']<page.locator('[data-field=startDate]').bounding_box()['y']
  expect(page.locator('.ef-context-office')).to_be_visible()
  page.locator('#ef-name').fill('Layout Verification')
  page.locator('.ef-footer .ef-primary').click()
  expect(page.locator('.ef-send button')).to_have_count(2)
  page.wait_for_function("document.querySelector('.ef-review button')?.classList.contains('ef-motion-button')")
  assert page.locator('.ef-send').evaluate('(e)=>getComputedStyle(e).justifyContent')=='flex-start'
  assert page.locator('.ef-review').evaluate('(e)=>getComputedStyle(e.querySelector("th")).fontSize===getComputedStyle(e.querySelector("td")).fontSize')
  assert not page.evaluate('document.documentElement.scrollWidth>innerWidth+1')
  page.locator('.ef-review button').first.click()
  expect(page.locator('.ef-choice').first).to_be_visible()
  print('PASS enquiry',locale,flush=True)
 browser.close()
