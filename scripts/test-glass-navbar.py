from playwright.sync_api import sync_playwright,expect
with sync_playwright() as p:
 b=p.chromium.launch()
 for brand in ['ceosuite','workwise']:
  for width in [1440,1024,390,320]:
   page=b.new_page(viewport={'width':width,'height':900})
   page.goto('http://127.0.0.1:5500/'+brand+'/',wait_until='domcontentloaded');page.wait_for_timeout(2200)
   header=page.locator('header.workspace-header')
   assert 'blur(22px)' in header.evaluate('(e)=>getComputedStyle(e,"::before").backdropFilter')
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(brand,width)
   if brand=='ceosuite' and width>=1024: assert page.locator('.default-logo:visible').first.evaluate('(e)=>getComputedStyle(e).filter')=='none'
   if width<1024:
    page.locator('.header-menu-btn:visible').click()
    expect(page.locator('.mobile-menu.active')).to_be_visible()
    box=page.locator('.mobile-menu.active').bounding_box()
    assert box['y']<900 and box['height']>100,(brand,box)
    assert page.locator('.mobile-menu.active').evaluate('(e)=>getComputedStyle(e).backgroundColor')=='rgba(252, 253, 255, 0.97)'
   else:
    page.locator('header .desktop-menu .nav-menu > .menu-item-has-children > a').first.hover()
    expect(page.locator('header .desktop-menu .nav-menu > .menu-item-has-children > .sub-menu').first).to_be_visible()
   print('PASS',brand,width,'glass navbar and menu')
   page.close()
 b.close()
