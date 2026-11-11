from playwright.sync_api import sync_playwright,expect
with sync_playwright() as p:
 b=p.chromium.launch()
 for brand in ['ceosuite','workwise']:
  page=b.new_page(viewport={'width':1440,'height':1000})
  page.goto('http://127.0.0.1:5500/'+brand+('/east-asia.html' if brand=='ceosuite' else '/'),wait_until='domcontentloaded');page.keyboard.press('Escape')
  globe=page.locator('.atlas-map');globe.scroll_into_view_if_needed();page.wait_for_timeout(500)
  box=globe.bounding_box(); pin=page.locator('.atlas-pin').first;before=pin.evaluate('(e)=>e.style.left')
  page.mouse.move(box['x']+box['width']*.6,box['y']+100);page.mouse.down();page.mouse.move(box['x']+box['width']*.6+100,box['y']+100,steps=10)
  assert pin.evaluate('(e)=>e.style.left')!=before
  page.mouse.up();assert page.locator('.office-atlas').get_attribute('data-phase') is None
  page.locator('.atlas-filter summary').click();page.locator('.atlas-choices button').filter(has_text='Hong Kong' if brand=='ceosuite' else 'All Hong Kong').first.click()
  expect(page.locator('.office-atlas')).to_have_attribute('data-phase','zoom')
  expect(page.locator('.office-atlas')).to_have_attribute('data-phase','details')
  stars=page.locator('.atlas-stars');assert stars.evaluate('(e)=>getComputedStyle(e).opacity')=='0'
  first=stars.evaluate('(e)=>e.toDataURL()');page.wait_for_timeout(300);assert first==stars.evaluate('(e)=>e.toDataURL()')
  page.locator('.atlas-back').click();page.wait_for_timeout(1000)
  photo=page.locator('[aria-label="Hong Kong office details"] img')
  page.locator('[aria-label="Hong Kong office details"]').hover(force=True)
  expect(photo).to_be_visible();page.wait_for_function('(src)=>[...document.images].some(i=>i.src===src && i.naturalWidth>0)',arg=photo.get_attribute('src'))
  assert float(stars.evaluate('(e)=>getComputedStyle(e).opacity'))>0
  print('PASS',brand,'drag, photo, zoom exit, static map stars and return')
  page.close()
 for brand in ['ceosuite','workwise']:
  context=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
  page=context.new_page();page.goto('http://127.0.0.1:5500/'+brand+('/east-asia.html' if brand=='ceosuite' else '/'),wait_until='domcontentloaded');page.keyboard.press('Escape')
  globe=page.locator('.atlas-map');globe.scroll_into_view_if_needed();page.wait_for_timeout(300)
  box=globe.bounding_box();x=box['x']+box['width']*.5;y=box['y']+70
  client=context.new_cdp_session(page)
  def touch(kind,x,y):
   client.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':[] if kind=='touchEnd' else [{'x':x,'y':y}]})
  pin=page.locator('.atlas-pin').first
  before=pin.evaluate('(e)=>e.style.left')
  touch('touchStart',x,y)
  for n in range(1,7): touch('touchMove',x+n*10,y)
  touch('touchEnd',x+60,y)
  assert pin.evaluate('(e)=>e.style.left')!=before
  assert page.locator('.office-atlas').get_attribute('data-phase') is None
  start=page.evaluate('scrollY');touch('touchStart',x,y)
  for n in range(1,8): touch('touchMove',x,y-n*12)
  touch('touchEnd',x,y-84);page.wait_for_timeout(300)
  assert page.evaluate('scrollY')>start
  print('PASS',brand,'touch rotation and vertical page scroll')
  context.close()
 b.close()
