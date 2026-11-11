"""Glass button interaction, geometry and menu preservation on root Live Server."""
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as p:
    browser = p.chromium.launch()
    for brand in ['ceosuite', 'workwise']:
        for width in [1440, 1024, 390, 320]:
            page = browser.new_page(viewport={'width':width,'height':900})
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            page.goto(f'http://127.0.0.1:5500/{brand}/', wait_until='domcontentloaded')
            header = page.locator('header.workspace-header')
            lens = header.locator('.nav-glass-lens')
            expect(lens).to_have_count(1)
            if width >= 1024:
                controls = header.locator('.desktop-menu .nav-menu > li > :is(a,button)')
                first, second = controls.nth(0), controls.nth(1)
                first.hover()
                expect(lens).to_have_class('nav-glass-lens is-visible')
                page.wait_for_timeout(450)
                start = lens.bounding_box()
                second.hover()
                page.wait_for_timeout(450)
                finish = lens.bounding_box()
                assert start['x'] != finish['x']
                assert finish['height'] <= 44
                assert second.evaluate('e=>getComputedStyle(e).transform') == 'none'
                assert 'blur(12px)' in lens.evaluate('e=>getComputedStyle(e).backdropFilter')
                # The decorative layer cannot prevent pointer or keyboard use.
                assert lens.evaluate('e=>getComputedStyle(e).pointerEvents') == 'none'
                first.focus()
                page.wait_for_timeout(450)
                assert abs(lens.bounding_box()['x']-start['x']) < 1
                if brand == 'ceosuite':
                    first.press('Enter')
                    expect(header.locator('.regional-menu-options:visible a')).to_have_text(['Southeast Asia','East Asia'])
                page.emulate_media(reduced_motion='reduce')
                assert lens.evaluate('e=>getComputedStyle(e).transitionDuration') == '0s'
            else:
                assert lens.evaluate('e=>getComputedStyle(e).display') == 'none'
                header.locator('.header-menu-btn:visible').click()
                expect(header.locator('.mobile-menu.active')).to_be_visible()
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            assert not errors, errors
            print('PASS',brand,width,'glass button movement, focus, menus and bounds',flush=True)
            page.close()
    browser.close()
