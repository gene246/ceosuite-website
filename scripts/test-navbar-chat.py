"""Sister-brand navbar states and click-only chat visibility on both brands."""
from playwright.sync_api import sync_playwright, expect

BASE = 'http://127.0.0.1:5500'
ROUTES = ['/en-sg/', '/en-sg/compare-plans/', '/ceosuite/compare-plans.html', '/workwise/en-hk/']

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(reduced_motion='reduce')
    page.route('https://**/*', lambda route: route.abort())
    for path in ROUTES:
        page.goto(BASE + path, wait_until='domcontentloaded')
        launcher = page.locator('.workspace-chat')
        expect(launcher).to_be_visible()
        panel = page.locator('.ceo-chat')
        # Simulate a legacy page reset overriding the browser's dialog default.
        page.add_style_tag(content='dialog { display: block; }')
        for width in [1440, 390, 320]:
            page.set_viewport_size({'width': width, 'height': 844})
            page.mouse.move(0, 400)
            page.locator('body').click(position={'x': 5, 'y': 400})
            expect(panel).to_be_hidden()
            expect(launcher).to_have_attribute('aria-expanded', 'false')
            switch = page.locator('header .regional-sister-brand')
            expect(switch).to_have_css('background-color', 'rgba(0, 0, 0, 0)')
            assert switch.locator('img').evaluate('e => getComputedStyle(e).filter') != 'none'
            switch.hover()
            expect(switch.locator('img')).to_have_css('filter', 'none')
            switch.focus()
            expect(switch.locator('img')).to_have_css('filter', 'none')
            for close_method in ['x', 'escape']:
                launcher.click()
                expect(panel).to_be_visible()
                expect(launcher).to_have_attribute('aria-expanded', 'true')
                close = panel.get_by_role('button', name='Close chat', exact=True)
                box = close.bounding_box()
                assert box and box['x'] >= 0 and box['x'] + box['width'] <= width + 1
                if close_method == 'x':
                    close.click()
                else:
                    page.keyboard.press('Escape')
                expect(panel).to_be_hidden()
                expect(launcher).to_have_attribute('aria-expanded', 'false')
                expect(launcher).to_be_focused()
            page.wait_for_timeout(250)
            expect(panel).to_be_hidden()
            print('PASS', path, width, 'navbar rest/hover/focus; chat initial/X/Escape/reopen', flush=True)
    # Shared-shell navigation must not reveal or duplicate the chat.
    page.set_viewport_size({'width': 1440, 'height': 844})
    page.goto(BASE + '/en-sg/', wait_until='domcontentloaded')
    expect(page.locator('.workspace-chat')).to_be_visible()
    page.locator('a[href$="/compare-plans/"]').first.click()
    page.wait_for_url('**/compare-plans/')
    expect(page.locator('.ceo-chat')).to_have_count(1)
    expect(page.locator('.ceo-chat')).to_be_hidden()
    page.locator('.workspace-chat').click()
    page.get_by_role('button', name='Close chat', exact=True).click()
    expect(page.locator('.ceo-chat')).to_be_hidden()
    print('PASS navigation to Compare Plans preserves closed chat', flush=True)
    browser.close()
