from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch()
 for width in [1440,390,320]:
  page=b.new_page(viewport={'width':width,'height':950})
  errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto('http://127.0.0.1:5500/ceosuite/compare-plans.html',wait_until='domcontentloaded');page.wait_for_timeout(1500)
  if width==1440:
   nav=page.locator('header .desktop-menu .glass-button-wrap')
   assert nav.locator('[data-glass-current]').count()==0
   assert page.locator('header .desktop-menu [data-glass-current]').count()==1
   other=nav.filter(has_text='About Us').first
   assert other.locator('.glass-button').evaluate('e=>getComputedStyle(e,"::after").opacity')=='0'
   other.hover();page.wait_for_timeout(600)
   assert other.locator('.glass-button').evaluate('e=>getComputedStyle(e).transform').startswith('matrix(0.975')
   assert other.locator('.glass-button').evaluate('e=>getComputedStyle(e,"::after").getPropertyValue("--angle-1").trim()')=='-125deg'
   page.screenshot(path='C:/Users/ezinn/AppData/Local/Temp/glass-ref-fixed.png')
  page.goto('http://127.0.0.1:5500/ceosuite/',wait_until='domcontentloaded')
  target=page.locator('[data-flow-glass]');target.locator('.glass-button').wait_for()
  def assert_readable():
   colors=target.evaluate('e=>[e,...e.querySelectorAll(".glass-button-text,.flow-arrow")].map(n=>getComputedStyle(n).color)')
   assert all(color=='rgb(23, 23, 23)' for color in colors),colors
  target.scroll_into_view_if_needed();page.mouse.move(0,0);page.wait_for_timeout(300)
  assert_readable()
  target.hover();page.wait_for_timeout(600)
  assert_readable()
  assert target.locator('.glass-button').evaluate('e=>getComputedStyle(e).transform').startswith('matrix(0.975')
  page.mouse.down();page.wait_for_timeout(500)
  assert_readable()
  assert target.evaluate('e=>getComputedStyle(e).transform').startswith('matrix3d')
  page.mouse.move(0,0);page.mouse.up()
  target.focus();page.wait_for_timeout(300);assert_readable()
  page.get_by_role('button',name='Next testimonial',exact=True).click()
  assert page.locator('.stagger-controls [role="status"]').inner_text().startswith('2 /')
  page.get_by_role('button',name='Next office photo',exact=True).click()
  assert page.locator('.orbit-counter').inner_text()=='2 / 3'
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  assert not errors,errors
  print('PASS',width,'glass motion, controls and responsive bounds',flush=True)
  page.close()
 b.close()
