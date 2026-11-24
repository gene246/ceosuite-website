import os
from playwright.sync_api import sync_playwright
os.environ['PW_TEST_SCREENSHOT_NO_FONTS_READY']='1'
with sync_playwright() as p:
 b=p.chromium.launch()
 for w in [1440,1920,2560,390]:
  q=b.new_page(viewport={'width':w,'height':900},reduced_motion='reduce');q.route('https://**/*',lambda r:r.abort())
  for slug in ['office-services','serviced-office','conference-facilities','virtual-offices','co-working','services']:
   q.goto('http://127.0.0.1:5500/ceosuite/'+slug+'.html');q.wait_for_timeout(700)
   arc=q.locator('.office-arc');print(w,slug,'carousels',arc.count(),flush=True)
   if not arc.count():continue
   arc.scroll_into_view_if_needed();stage=arc.locator('.arc-stage')
   bounds=stage.bounding_box()
   viewport=q.evaluate('document.documentElement.clientWidth')
   assert abs(bounds['x'])<2 and abs(bounds['width']-viewport)<2,(w,slug,bounds,viewport)
   assert arc.locator('.arc-card').count()>0
   before=arc.locator('.arc-count').inner_text();arc.get_by_role('button',name='Next office',exact=True).click();q.wait_for_timeout(100);assert before!=arc.locator('.arc-count').inner_text()
   stage.focus();q.keyboard.press('Home');assert arc.locator('.arc-count').inner_text().startswith('1 /')
   link=arc.locator('.arc-active a');assert '/location/' in link.get_attribute('href')
   assert q.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
   if slug=='serviced-office':
    q.screenshot(path=f'docs/reports/glass-refinement/arc-{w}.png')
    picker=q.locator('.ceo-location-near-you .custom-dropdown');picker.locator('[data-value="singapore"]').evaluate('e=>e.click()');q.wait_for_timeout(100)
    assert arc.locator('.arc-card').count()==1
    picker.locator('[data-value="all"]').evaluate('e=>e.click()');assert arc.locator('.arc-card').count()==4
  q.close()
 b.close()
