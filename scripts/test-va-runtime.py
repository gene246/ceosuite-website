"""Current runtime/security regression checks; no messages are sent."""
import os
from playwright.sync_api import sync_playwright, expect

BASE = os.getenv('VA_BASE_URL', 'http://127.0.0.1:8080').rstrip('/')
ROUTES = ['/en-sg/', '/en-sg/careers/', '/en-sg/about-us/',
          '/en-sg/location-listing/', '/en-sg/contact-us/', '/workwise/en-hk/',
          '/workwise/en-hk/space/private-offices/',
          '/workwise/en-hk/get-in-touch/', '/workwise/zh-hk/privacy-policy/']

with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page()
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    for width in (1440, 390, 320):
        page.set_viewport_size({'width': width, 'height': 900})
        for route in ROUTES:
            response = page.goto(BASE + route, wait_until='domcontentloaded')
            assert response.status == 200, route
            page.wait_for_timeout(450)
            intro = page.locator('.workspace-intro button,.ww-intro button')
            if intro.count():
                page.evaluate("document.querySelector('.workspace-intro button,.ww-intro button')?.click()")
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), (width, route)
        print(f'PASS {width}px: nine current routes, no overflow', flush=True)

    page.set_viewport_size({'width': 1440, 'height': 900})
    page.goto(BASE + '/en-sg/')
    intro = page.locator('.workspace-intro')
    if intro.count():
        expect(intro).to_have_class('workspace-intro glass-intro intro-ready')
        page.evaluate("document.querySelector('.workspace-intro button')?.click()")
    page.locator('.workspace-chat').click()
    page.locator('.ceo-chat input[name="Name"]').fill('VA Test')
    page.locator('.ceo-chat input[name="Email"]').fill('va@example.test')
    page.locator('.ceo-chat button[aria-label="Close chat"]').click()
    page.locator('.workspace-chat').click()
    expect(page.locator('.ceo-chat input[name="Name"]')).to_have_value('')
    page.locator('.ceo-chat button[aria-label="Close chat"]').click()

    privacy = browser.new_page()
    privacy.add_init_script("sessionStorage.setItem('enquiry-language-draft-ceosuite', JSON.stringify({locale:'zh-hk',answers:[['partner',{name:'VA Test',email:'va@example.test'}]]}))")
    privacy.goto(BASE + '/en-sg/contact-us/')
    expect(privacy.locator('#guided-enquiry')).to_be_attached()
    assert privacy.evaluate("sessionStorage.getItem('enquiry-language-draft-ceosuite') === null")
    privacy.evaluate("dispatchEvent(new Event('pagehide'))")
    draft = privacy.evaluate("JSON.parse(sessionStorage.getItem('enquiry-language-draft-ceosuite'))")
    assert draft['version'] == 2 and 'va@example.test' not in str(draft)
    privacy.close()

    for route in ('/scripts%5Cserve.mjs', '/Scripts/serve.mjs', '/docs/scans/report.md', '/.env', '/package.json'):
        response = page.request.get(BASE + route)
        assert response.status == 403, route
        assert response.headers['x-content-type-options'] == 'nosniff'
    page.emulate_media(reduced_motion='reduce')
    for route, selector in (('/en-sg/', '.workspace-intro'), ('/workwise/en-hk/', '.ww-intro')):
        page.goto(BASE + route)
        expect(page.locator(selector)).to_have_count(0)
    assert not errors, errors
    print('PASS chat reset, legacy draft purge, non-personal drafts, private paths and reduced motion', flush=True)
    browser.close()
