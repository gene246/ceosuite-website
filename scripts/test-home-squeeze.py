"""Homepage-only squeeze geometry, loop navigation and usable office links."""
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as p:
    browser=p.chromium.launch()
    for width in [320,390,768,1440]:
        page=browser.new_page(viewport={'width':width,'height':950})
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto('http://127.0.0.1:5500/ceosuite/',wait_until='domcontentloaded')
        section=page.locator('.home-office-squeeze')
        section.scroll_into_view_if_needed()
        page.wait_for_timeout(400)
        assert section.locator('.squeeze-panel').count()==5
        assert section.locator('.squeeze-panel').evaluate_all('es=>new Set(es.map(e=>Math.round(e.getBoundingClientRect().height))).size===1')
        next_button=section.get_by_role('button',name='Next office',exact=True)
        prev=section.get_by_role('button',name='Previous office',exact=True)
        for expected in ['02','03','04','01']:
            next_button.click();page.wait_for_timeout(1150)
            expect(section.locator('.squeeze-count')).to_contain_text(expected)
            expect(section.locator('.expanded .liquid-metal-link')).to_be_visible()
            assert section.locator('.squeeze-caption:not([inert])').count()==1
            assert section.locator('.squeeze-panel').count()==5
        prev.click();page.wait_for_timeout(1150)
        expect(section.locator('.squeeze-count')).to_contain_text('04')
        # Rapid changes are queued without losing cards or breaking the order.
        next_button.click();next_button.click();page.wait_for_timeout(2300)
        expect(section.locator('.squeeze-count')).to_contain_text('02')
        section.locator('.expanded .squeeze-strip').focus()
        page.keyboard.press('Home');page.wait_for_timeout(1150)
        expect(section.locator('.squeeze-count')).to_contain_text('01')
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
        page.screenshot(path=f'reports/design-draft/squeeze-verified-{width}.png')
        page.emulate_media(reduced_motion='reduce');prev.click();page.wait_for_timeout(100)
        expect(section.locator('.squeeze-count')).to_contain_text('04')
        assert not errors,errors
        print('PASS squeeze',width,flush=True)
        page.close()
    browser.close()
