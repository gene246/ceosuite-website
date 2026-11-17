"""Search uses translated service labels and preserves the selected locale."""
import os
from playwright.sync_api import sync_playwright, expect
BASE=os.getenv('TEST_BASE_URL','http://127.0.0.1:8080').rstrip('/')
with sync_playwright() as pw:
 browser=pw.chromium.launch()
 page=browser.new_page(viewport={'width':390,'height':844})
 page.route('https://**/*',lambda route:route.abort())
 for prefix in ['zh-cn','zh-hk','ko-kr','ja-jp','ms-my','id-id','fil-ph','th-th','vi-vn','workwise/zh-hk']:
  page.goto(f'{BASE}/{prefix}/',wait_until='domcontentloaded')
  page.wait_for_function("document.documentElement.dataset.localeReady==='true'")
  page.locator('.header-search-btn,.site-search-trigger').first.click()
  term=page.evaluate("SiteLocale.translate('Private Offices')")
  page.locator('#site-search-query').fill(term)
  page.locator('.site-search form').evaluate('(e)=>e.requestSubmit()')
  expect(page.locator('.site-search-list a').first).to_be_visible()
  links=page.locator('.site-search-list a').evaluate_all('(es)=>es.map(e=>e.getAttribute("href"))')
  assert all('/'+prefix+'/' in href for href in links),(prefix,links)
  assert not page.evaluate('document.documentElement.scrollWidth>innerWidth+1')
  page.locator('.site-search-close').click()
  expect(page.locator('.site-search')).not_to_have_class('site-search is-open')
  assert page.locator('.site-search').evaluate('(e)=>e.inert')
  page.reload(wait_until='domcontentloaded')
  page.wait_for_function("document.documentElement.dataset.localeReady==='true'")
  expect(page.locator('.site-search-list a').first).to_be_visible()
  print('PASS localized search',prefix,flush=True)
 browser.close()
