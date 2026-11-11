from playwright.sync_api import sync_playwright,expect
with sync_playwright() as p:
 b=p.chromium.launch();page=b.new_page(viewport={'width':1440,'height':900})
 page.goto('http://127.0.0.1:5500/ceosuite/',wait_until='domcontentloaded');page.wait_for_timeout(2200)
 logo=page.locator('header .logo>a').first
 logo.hover();assert logo.evaluate('(e)=>e.querySelector("img:not(.transparent-logo)").getAnimations().some(a=>a.id==="brand-logo-reveal")')
 page.wait_for_timeout(750);assert logo.locator('img:not(.transparent-logo)').evaluate('(e)=>getComputedStyle(e).filter')=='none'
 link=page.locator('footer .footer-groups .sub-menu a').first
 href=link.get_attribute('href');link.scroll_into_view_if_needed();link.hover();page.wait_for_timeout(500)
 assert link.evaluate('(e)=>getComputedStyle(e,"::after").transform')=='matrix(1, 0, 0, 1, 0, 0)'
 assert link.get_attribute('href')==href
 page.mouse.move(0,0);link.focus();page.wait_for_timeout(500)
 assert link.evaluate('(e)=>getComputedStyle(e,"::after").transform')=='matrix(1, 0, 0, 1, 0, 0)'
 page.emulate_media(reduced_motion='reduce');logo.scroll_into_view_if_needed();logo.hover()
 assert not logo.evaluate('(e)=>e.querySelector("img:not(.transparent-logo)").getAnimations().some(a=>a.id==="brand-logo-reveal")')
 page.set_viewport_size({'width':390,'height':844});assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
 print('PASS logo replay, red logo preserved, footer underline, keyboard, reduced motion and mobile width')
 b.close()
