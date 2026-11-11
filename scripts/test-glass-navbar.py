from playwright.sync_api import sync_playwright,expect
from PIL import Image, ImageChops, ImageStat
import io
import os
os.environ['PW_TEST_SCREENSHOT_NO_FONTS_READY']='1'
with sync_playwright() as p:
 b=p.chromium.launch()
 for brand in ['ceosuite','workwise']:
  for width in [1440,1024,390,320]:
   page=b.new_page(viewport={'width':width,'height':900})
   page.goto('http://127.0.0.1:5500/'+brand+'/',wait_until='domcontentloaded');page.wait_for_timeout(2200)
   header=page.locator('header.workspace-header')
   assert 'blur(22px)' in header.evaluate('(e)=>getComputedStyle(e,"::before").backdropFilter')
   # Legacy search-overlay CSS must not hide or enlarge the glass surface.
   for section in ['.ceo-text-and-image','.ceo-premium-workspace'] if brand=='ceosuite' else ['.wise-hero']:
    target=page.locator(section).first
    y=target.evaluate('e=>e.getBoundingClientRect().top+scrollY') if target.count() else 1000
    page.evaluate('(y)=>scrollTo({top:y+180,behavior:"instant"})',y)
    page.wait_for_timeout(120)
    page.evaluate('(y)=>scrollTo({top:y+80,behavior:"instant"})',y)
    page.wait_for_timeout(150)
    surface=header.evaluate('''e=>{const s=getComputedStyle(e,"::before");return {display:s.display,opacity:s.opacity,height:parseFloat(s.height),header:e.offsetHeight,bg:s.backgroundColor,headerOpacity:getComputedStyle(e).opacity}}''')
    assert surface['display']=='block' and surface['opacity']=='1', (brand,width,surface)
    assert abs(surface['height']-surface['header'])<=2, (brand,width,surface)
    assert surface['headerOpacity']=='1', (brand,width,surface)
    assert surface['bg']==('rgba(250, 252, 255, 0.78)' if brand=='ceosuite' else 'rgba(24, 38, 56, 0.84)'), surface
   page.evaluate('scrollTo({top:0,behavior:"instant"})')
   page.wait_for_timeout(150)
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
   if brand=='ceosuite' and width==1440:
    page.mouse.move(0,800)
    # A high-contrast backdrop proves the blur actually paints, rather than only
    # existing in computed CSS. Remove the temporary fixture before leaving.
    page.evaluate("""()=>{const e=document.createElement('div');e.id='glass-test-backdrop';e.style='position:fixed;inset:0 0 auto;height:100px;z-index:90;background:repeating-linear-gradient(90deg,black 0 10px,white 10px 20px)';document.body.append(e)}""")
    crop=(0,0,width,int(header.bounding_box()['height']))
    blurred=Image.open(io.BytesIO(page.screenshot())).convert('RGB').crop(crop)
    override=page.add_style_tag(content='header.workspace-header::before{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}')
    unblurred=Image.open(io.BytesIO(page.screenshot())).convert('RGB').crop(crop)
    assert sum(ImageStat.Stat(ImageChops.difference(blurred,unblurred)).mean)>15
    override.evaluate('e=>e.remove()')
    page.locator('#glass-test-backdrop').evaluate('e=>e.remove()')
   print('PASS',brand,width,'visible glass over light/dark sections, upward scroll and menu')
   page.close()
 b.close()
