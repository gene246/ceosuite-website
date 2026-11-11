"""Photo reveals track normal scrolling and finish at the viewport centre."""
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch()
    for route in ['ceosuite/office-services.html', 'workwise/']:
        for width in [1440, 390, 320]:
            page = browser.new_page(viewport={'width': width, 'height': 900})
            page.goto('http://127.0.0.1:5500/' + route, wait_until='domcontentloaded')
            photo = page.locator('.scroll-photograph').first
            photo.wait_for(state='attached')
            page.wait_for_timeout(1900)
            def position(stage):
                photo.evaluate('''(e,stage)=>{
                    const r=e.getBoundingClientRect();
                    const shift=parseFloat(e.style.getPropertyValue('--scroll-shift'))||0;
                    const target=stage==='start'?innerHeight-20:innerHeight/2-r.height/2;
                    window.scrollTo({top:scrollY+r.top-shift-target,behavior:'instant'});
                }''', stage)
                page.wait_for_timeout(350)
                return photo.evaluate('''e=>({
                    x:parseFloat(e.style.getPropertyValue('--photo-inset-x')),
                    shift:parseFloat(e.style.getPropertyValue('--scroll-shift')),
                    opacity:getComputedStyle(e).opacity,
                    clip:getComputedStyle(e).clipPath
                })''')
            start = position('start')
            assert start['x'] > .1, start
            complete = position('centre')
            assert complete['x'] < .01 and complete['shift'] < .01, complete
            assert float(complete['opacity']) == 1, complete
            # No delayed settling or feedback from the previous frame's translation.
            page.wait_for_timeout(500)
            assert position('centre')['x'] < .01
            assert position('start')['x'] > .1
            page.emulate_media(reduced_motion='reduce')
            assert photo.evaluate('e=>getComputedStyle(e).clipPath') == 'none'
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            print('PASS',route,width,'opening, centre completion, reverse scroll, reduced motion and bounds',flush=True)
            page.close()
    browser.close()
