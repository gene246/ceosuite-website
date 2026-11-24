import os
from playwright.sync_api import sync_playwright
os.environ['PW_TEST_SCREENSHOT_NO_FONTS_READY']='1'
with sync_playwright() as p:
 b=p.chromium.launch()
 for w in [1440,390]:
  q=b.new_page(viewport={'width':w,'height':950},reduced_motion='reduce');q.route('https://**/*',lambda r:r.abort())
  q.goto('http://127.0.0.1:5500/ceosuite/location/centennial-tower.html');q.wait_for_timeout(600)
  s=q.locator('.ceo-location-detail-available-services');s.scroll_into_view_if_needed()
  assert s.locator('.service-glass-card').count()>=3
  links=s.locator('.service-glass-card a.glass-button-wrap');assert links.count()>=3
  for a in links.all():
   if not a.is_visible() or a.evaluate('e=>!!e.closest("[inert]")'):continue
   a.hover();q.wait_for_timeout(500)
   assert a.evaluate('e=>getComputedStyle(e).color')=='rgb(32, 41, 50)'
   assert a.get_attribute('href')
  button=s.locator('.button-collpase button').first
  button.click();assert button.get_attribute('aria-expanded')=='true'
  button.click();assert button.get_attribute('aria-expanded')=='false'
  assert q.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
  s.scroll_into_view_if_needed();q.screenshot(path=f'docs/reports/glass-refinement/services-{w}.png')
  q.emulate_media(reduced_motion='no-preference');q.mouse.move(w//3,500);q.wait_for_timeout(250)
  assert s.evaluate('e=>!!e.style.getPropertyValue("--ambient-x")')
  print('PASS',w,'card surfaces, action contrast, disclosure, bounds and pointer response',flush=True)
  q.close()
 b.close()


