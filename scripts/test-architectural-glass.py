"""Content and responsive interaction checks for the scoped CEO SUITE visual pass.

Run against root Live Server. If the pre-change inventory is available, compare
all source copy, links, imagery and tours as well as the protected globe/intro code.
"""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

os.environ['PW_TEST_SCREENSHOT_NO_FONTS_READY'] = '1'
ROOT = Path(__file__).resolve().parents[1]
BASE = 'http://127.0.0.1:5500'
import runpy
runpy.run_path(str(ROOT / 'scripts/test-glass-refinement.py'))['verify_content']()

with sync_playwright() as p:
    browser = p.chromium.launch()
    for width, height in [(2560,1440),(1440,900),(1024,768),(768,1024),(390,844),(320,740)]:
        page = browser.new_page(viewport={'width':width,'height':height}, reduced_motion='reduce')
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.goto(BASE+'/ceosuite/'+('home.html' if width==390 else 'index.html'), wait_until='domcontentloaded')
        page.locator('.office-atlas').wait_for()
        expect(page.locator('#home-title')).to_have_text('Asia’s Premium Serviced Offices for Rent')
        hero = page.locator('.concept-hero').bounding_box()
        assert abs(hero['width']-width)<1 and abs(hero['y']+hero['height']-height)<2, (width,hero)
        for selector in ['#home-title','.concept-actions','.concept-gallery']:
            box = page.locator(selector).bounding_box()
            assert box['x']>=0 and box['x']+box['width']<=width+1, (width,selector,box)
            assert box['y']+box['height']<=height, (width,selector,box)
        # The featured-office link and floating WhatsApp target must not collide.
        a = page.locator('.concept-gallery').bounding_box()
        w = page.locator('.workspace-whatsapp').bounding_box()
        assert a['x']+a['width']<=w['x'] or a['y']+a['height']<=w['y'], (width,a,w)
        assert page.locator('.atlas-pin').count()==12
        expect(page.locator('#atlas-value')).to_have_text('All')
        # Keep every published tour available and coordinate its office link.
        select = page.locator('[data-tour-office]')
        for option in select.locator('option').all():
            value = option.get_attribute('value')
            select.select_option(value, force=True)
            expect(page.locator('.office-tour iframe')).to_have_attribute('src', value)
            expect(page.locator('[data-tour-location]')).to_have_attribute('href',option.get_attribute('data-office-href'))
        page.get_by_role('button',name='Next testimonial',exact=True).click()
        expect(page.locator('.stagger-controls [role="status"]')).to_have_text('02 / 06')
        page.get_by_role('button',name='Next office photo',exact=True).click()
        expect(page.locator('.orbit-counter')).to_have_text('02 / 03')
        # Every chapter fits horizontally, including narrow phones.
        for section in page.locator('main>section,main>div').all():
            section.scroll_into_view_if_needed()
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'), width
        assert not errors, errors
        print('PASS',width,'viewport, controls, tours, globe, no overflow', flush=True)
        page.close()
    # Exercise the actual touch gesture, not just Swiper's programmatic API.
    page = browser.new_page(viewport={'width':390,'height':844}, is_mobile=True,
                            has_touch=True, reduced_motion='reduce')
    page.goto(BASE+'/ceosuite/',wait_until='domcontentloaded')
    page.locator('.ceo-premium-workspace a.group').first.scroll_into_view_if_needed()
    client = page.context.new_cdp_session(page)
    for _ in range(3):
        client.send('Input.dispatchTouchEvent', {'type':'touchStart','touchPoints':[{'x':310,'y':450}]})
        for x in range(290,59,-23):
            client.send('Input.dispatchTouchEvent', {'type':'touchMove','touchPoints':[{'x':x,'y':450}]})
        client.send('Input.dispatchTouchEvent', {'type':'touchEnd','touchPoints':[]})
        page.wait_for_timeout(650)
    assert page.locator('.ceo-premium-workspace .swiper').evaluate('e=>e.swiper.isEnd')
    box = page.locator('.ceo-premium-workspace a.group').last.bounding_box()
    assert box['x']>=0 and box['x']+box['width']<=390
    print('PASS touch swipe reaches the final workspace card',flush=True)
    page.close()
    # Normal-motion visitors still get the original entrance and rolling digits.
    page = browser.new_page(viewport={'width':1440,'height':900})
    page.add_init_script('''window.motionIds=[];const original=Element.prototype.animate;
      Element.prototype.animate=function(frames,options){
        if(options?.id)motionIds.push(options.id);return original.call(this,frames,options)};''')
    page.goto(BASE+'/ceosuite/',wait_until='domcontentloaded')
    page.locator('.workspace-intro').wait_for(state='detached')
    page.locator('.ceo-premium-workspace a.group').first.scroll_into_view_if_needed()
    page.wait_for_function('motionIds.includes("workspace-price-roll")')
    page.wait_for_timeout(2000)
    assert page.locator('.workspace-price').all_text_contents()==['800','100','54','75']
    assert 'page-hero-entrance' in page.evaluate('motionIds')
    print('PASS original hero entrance and rolling prices',flush=True)
    page.close()
    # Styles retained by navigation must not recolor another template or Work Wise.
    page = browser.new_page(reduced_motion='reduce')
    for path in ['/ceosuite/compare-plans.html','/workwise/']:
        page.goto(BASE+path, wait_until='domcontentloaded')
        before = page.locator('header.workspace-header').evaluate('e=>getComputedStyle(e,"::before").background')
        page.add_style_tag(url=BASE+'/shared/css/architectural-glass.css')
        after = page.locator('header.workspace-header').evaluate('e=>getComputedStyle(e,"::before").background')
        assert before == after, path
    print('PASS visual scope isolation', flush=True)
    browser.close()
