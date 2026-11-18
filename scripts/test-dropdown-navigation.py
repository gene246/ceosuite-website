"""Flat navbar, dropdown motion, keyboard controls and responsive bounds."""
import os
os.environ['PW_TEST_SCREENSHOT_NO_FONTS_READY']='1'
from playwright.sync_api import sync_playwright,expect
with sync_playwright() as p:
 b=p.chromium.launch()
 for brand in ['ceosuite','workwise']:
  for width in [1440,1024,768,390,320]:
   q=b.new_page(viewport={'width':width,'height':900});errors=[];q.on('pageerror',lambda e:errors.append(str(e)))
   q.route('https://**/*',lambda route:route.abort())
   q.goto('http://127.0.0.1:8080/'+brand+'/');q.wait_for_timeout(2200)
   q.keyboard.press('Escape')
   assert q.locator('header.workspace-header .glass-button,header.workspace-header .nav-glass-lens').count()==0
   items=q.locator('.desktop-menu .animated-dropdown')
   if width>=(1280 if brand=='ceosuite' else 1024) and q.locator('.desktop-menu').is_visible():
    assert items.count()>0
    for item in items.all():
     trigger=item.locator(':scope > a,:scope > button');panel=item.locator(':scope > .animated-dropdown-panel')
     trigger.hover();q.wait_for_timeout(450)
     expect(trigger).to_have_attribute('aria-expanded','true')
     box=panel.bounding_box();assert box['width']<=601

     assert panel.locator('a img').evaluate_all('images=>images.every(e=>getComputedStyle(e).display==="none")')
     assert box['x']>=15 and box['x']+box['width']<=width-15
     if panel.evaluate("e=>e.classList.contains('regional-menu-options')"):
      first=panel.locator(':scope>li').first
      assert first.inner_text().startswith('SINGAPORE')
      assert first.evaluate('e=>getComputedStyle(e).columnSpan')=='none'
      assert first.bounding_box()['width']<box['width']*.6
     assert panel.evaluate('e=>!e.inert&&getComputedStyle(e).visibility==="visible"')
     assert trigger.locator('.glass-button').count()==0
     panel.locator('a').first.focus();q.keyboard.press('Escape');q.wait_for_timeout(300)
     expect(trigger).to_have_attribute('aria-expanded','false')
     assert panel.evaluate('e=>e.inert')
     trigger.press('ArrowDown');expect(trigger).to_have_attribute('aria-expanded','true')
     expect(panel.locator('a').first).to_be_focused()
     q.keyboard.press('Escape')
    if brand=='ceosuite':
     trigger=q.locator('.desktop-menu .header-office-and-services-menu > a');trigger.hover();q.wait_for_timeout(450)

   else:
    # Desktop enhancements do not steal mobile disclosure handlers.
    region=q.locator('.mobile-menu .regional-menu-item')
    if region.count():
     region.locator(':scope > button').evaluate('e=>e.click()')
     expect(region.locator(':scope > button')).to_have_attribute('aria-expanded','true')
     region.locator(':scope > button').evaluate('e=>e.click()')
     expect(region.locator(':scope > button')).to_have_attribute('aria-expanded','false')
   assert q.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
   assert not errors,errors
   print('PASS',brand,width,'dropdown bounds, flat controls, controls',flush=True);q.close()
 b.close()
