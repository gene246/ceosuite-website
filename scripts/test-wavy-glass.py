import os,json,hashlib
from pathlib import Path
from playwright.sync_api import sync_playwright
os.environ['PW_TEST_SCREENSHOT_NO_FONTS_READY']='1'
paths=['ceosuite/','ceosuite/conference-facilities.html','ceosuite/office-services.html','ceosuite/frequently-asked-questions.html','ceosuite/southeast-asia.html','ceosuite/east-asia.html','ceosuite/compare-plans.html','workwise/','workwise/faqs.html']
with sync_playwright() as p:
 b=p.chromium.launch()
 for w in [1440,390]:
  q=b.new_page(viewport={'width':w,'height':900},reduced_motion='reduce')
  q.route('https://**/*',lambda r:r.abort())
  for path in paths:
   q.goto('http://127.0.0.1:5500/'+path,wait_until='domcontentloaded');q.wait_for_timeout(450)
   hero=q.locator('[data-fluid-hero]').first
   assert hero.count(),path
   assert q.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),path
   assert q.locator('main [data-disclosure]:not(.js-compare-mobile):not(.glass-disclosure)').count()==0,path
   if 'faqs' in path or 'frequently' in path:
    item=q.locator('.faq-tab-content.active .glass-disclosure').first
    button=item.locator('button[aria-controls]').first
    if button.get_attribute('aria-expanded')=='true': button.click()
    button.click();assert button.get_attribute('aria-expanded')=='true'
    assert item.evaluate('e=>getComputedStyle(e,"::before").opacity')=='1'
    button.click();assert button.get_attribute('aria-expanded')=='false'
   print('PASS',w,path,flush=True)
  q.goto('http://127.0.0.1:5500/ceosuite/conference-facilities.html');q.emulate_media(reduced_motion='no-preference');q.wait_for_timeout(600)
  photo=q.locator('img.scroll-photograph').first
  photo.evaluate('e=>window.scrollBy(0,e.getBoundingClientRect().top-innerHeight*.83)');q.wait_for_timeout(400)
  assert float(photo.evaluate('e=>e.style.getPropertyValue("--photo-inset-x")').rstrip('%'))==0
  q.screenshot(path=f'reports/glass-refinement/wavy-meetings-{w}.png')
  q.close()
 b.close()
for f,h in json.loads(Path('reports/glass-refinement/wavy-protected.json').read_text()).items():
 assert hashlib.sha256(Path(f).read_bytes()).hexdigest()==h,f
print('PASS protected globe, loader and base styles unchanged')
