"""Native office links, shader motion, restored glass and responsive regressions."""
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as p:
    browser = p.chromium.launch()
    for width in [1440, 390]:
        page = browser.new_page(viewport={'width': width, 'height': 950})
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        for route in ['', 'serviced-office.html', 'compare-plans.html']:
            page.goto('http://127.0.0.1:5500/ceosuite/' + route, wait_until='domcontentloaded')
            link = page.locator('.liquid-metal-link').first
            link.scroll_into_view_if_needed()
            expect(link.locator('canvas')).to_have_count(1)
            page.wait_for_timeout(600)
            before = link.screenshot()
            link.hover()
            page.wait_for_timeout(400)
            assert before != link.screenshot(), 'Shader must visibly move'
            assert link.get_attribute('href'), 'Original office destination retained'
            page.emulate_media(reduced_motion='reduce')
            page.wait_for_timeout(400)
            frozen = link.screenshot()
            page.wait_for_timeout(200)
            assert frozen == link.screenshot(), 'Reduced motion must stop the shader'
            page.emulate_media(reduced_motion='no-preference')
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
            assert page.locator('footer').first.evaluate('e=>getComputedStyle(e).backgroundColor') == 'rgb(17, 17, 17)'
            if not route:
                assert page.locator('.squeeze-strip.liquid-metal-link').count() == 0
                assert page.locator('.flow-next .glass-button-wrap').count() == 2
                arrow = page.locator('.stagger-controls button').first
                if arrow.count():
                    assert arrow.locator('.glass-button').count() == 1
            print('PASS', width, route or 'home', flush=True)
        assert not errors, errors
        page.close()
    browser.close()
