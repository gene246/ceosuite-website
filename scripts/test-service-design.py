"""Office & Services layouts, repeated carousel order and motion lifecycle."""
import os
from playwright.sync_api import sync_playwright, expect

BASE = os.environ.get('TEST_BASE_URL', 'http://127.0.0.1:8080').rstrip('/')
ROUTES = ['office-services', 'serviced-office', 'conference-facilities', 'virtual-offices', 'co-working', 'services']

with sync_playwright() as p:
    browser = p.chromium.launch()
    for width in [320, 390, 768, 1440]:
        page = browser.new_page(viewport={'width': width, 'height': 900}, reduced_motion='reduce')
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        for route in ROUTES:
            page.goto(f'{BASE}/ceosuite/{route}.html', wait_until='domcontentloaded')
            page.wait_for_selector('.service-editorial-hero h1')
            page.wait_for_selector('.office-arc-dense .arc-card', state='attached')
            page.wait_for_timeout(250)
            if route == 'office-services':
                assert page.locator('.service-tab-content:not(.active)').evaluate_all('(es)=>es.every(e=>e.offsetHeight===0)')
            assert page.locator('main h1').count() == 1, route
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'), (route, width)
            expect(page.locator('.service-motion-toggle')).to_be_hidden()
            cards = page.locator('.office-arc-dense .arc-card')
            names = cards.locator('h3').all_text_contents()
            unique = list(dict.fromkeys(names))
            assert len(names) >= 9
            assert names == [unique[i % len(unique)] for i in range(len(names))]
            carousel = page.locator('.office-arc-dense')
            carousel.scroll_into_view_if_needed()
            if width == 1440:
                full = cards.evaluate_all('(cards)=>cards.filter(c=>{const r=c.getBoundingClientRect();return r.left>=0 && r.right<=innerWidth && getComputedStyle(c).visibility!=="hidden"}).length')
                assert full >= 5, (route, full)
            carousel.locator('.arc-stage').press('End')
            expect(carousel.locator('.arc-count')).to_have_text(f'{len(unique)} / {len(unique)}')
            carousel.get_by_role('button', name='Next office', exact=True).click()
            expect(carousel.locator('.arc-count')).to_have_text(f'1 / {len(unique)}')
            assert carousel.locator('.arc-active h3').inner_text() == unique[0]
            print('PASS layout and loop', width, route, flush=True)
        assert not errors, errors
        page.close()

    page = browser.new_page(viewport={'width':1440, 'height':1000})
    page.goto(f'{BASE}/ceosuite/serviced-office.html')
    page.wait_for_selector('.service-motion-toggle')
    page.wait_for_function('!document.querySelector(".workspace-intro")')
    photo = page.locator('.service-hero-media .swiper-slide > img').first
    page.wait_for_function('document.querySelector(".service-hero-media img").getAnimations().some(a=>a.playState==="running")')
    page.locator('.service-motion-toggle').click()
    assert photo.evaluate('(img)=>img.getAnimations().every(a=>a.playState==="paused")')
    page.get_by_role('button', name='Play Motion', exact=True).click()
    page.locator('.office-arc').scroll_into_view_if_needed()
    page.wait_for_timeout(150)
    assert photo.evaluate('(img)=>img.getAnimations().every(a=>a.playState==="paused")')
    # A single-office filter still fills the track without false counter totals.
    picker = page.locator('.ceo-location-near-you .custom-dropdown')
    picker.click()
    picker.locator('li[data-value="singapore"]').click()
    expect(page.locator('.arc-count')).to_have_text('01 / 01')
    assert page.locator('.arc-card').count() >= 9
    assert len(set(page.locator('.arc-card h3').all_text_contents())) == 1
    # The hero's enquiry action reaches the existing form without a new document.
    page.evaluate('window.serviceDocument=document')
    page.locator('.service-hero-explore').click()
    page.wait_for_selector('.enquiry-flow')
    assert page.evaluate('document===window.serviceDocument')
    page.go_back()
    page.wait_for_selector('.service-editorial-hero')
    assert page.locator('.service-editorial-hero').count() == 1
    print('PASS motion, single-office filter, enquiry navigation and history', flush=True)
    browser.close()
