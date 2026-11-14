"""Standalone card materials and booking destinations stay consistent with rails."""
import os
from playwright.sync_api import sync_playwright

BASE = os.environ.get('TEST_BASE_URL', 'http://127.0.0.1:8080').rstrip('/')
ROUTES = ['conference-facilities', 'serviced-office', 'virtual-offices', 'services',
          'about-us', 'our-brands', 'locations']
with sync_playwright() as p:
    browser = p.chromium.launch()
    for width in [390, 1440]:
        page = browser.new_page(viewport={'width': width, 'height': 1000}, reduced_motion='reduce')
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        for route in ROUTES:
            page.goto(f'{BASE}/ceosuite/{route}.html')
            page.wait_for_timeout(450)
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'), (route, width)
            cards = page.locator('.liquid-card:not(.squeeze-panel):not(.stagger-ready figure)')
            assert cards.count(), route
            assert cards.evaluate_all('(es)=>es.every(e=>e.classList.contains("photo-glass"))'), route
            if route == 'conference-facilities':
                buttons = page.locator('.ceo-choose-perfect-meeting-plan a.liquid-reference-link')
                assert buttons.count() == 4
                for button in buttons.all():
                    assert 'book-a-meeting-room.html?location_category=singapore' in button.get_attribute('href')
                    assert button.locator('.btn-wrapper').evaluate('e=>e.getBoundingClientRect().height') >= 48
                page.locator('.ceo-choose-perfect-meeting-plan').scroll_into_view_if_needed()
                page.screenshot(path=f'reports/design-draft/card-material-{width}.png')
            print('PASS standalone cards', width, route, flush=True)
        assert not errors, errors
        page.close()
    page = browser.new_page(viewport={'width':1440,'height':1000})
    page.goto(f'{BASE}/ceosuite/conference-facilities.html')
    card = page.locator('.ceo-choose-perfect-meeting-plan .liquid-card').first
    card.scroll_into_view_if_needed()
    button = card.locator('a.liquid-reference-link')
    optics = button.locator('.btn-wrapper')
    before = optics.evaluate('e=>getComputedStyle(e).boxShadow')
    button.hover()
    page.wait_for_timeout(350)
    assert optics.evaluate('e=>getComputedStyle(e).boxShadow') != before
    assert card.evaluate('e=>getComputedStyle(e).translate') != 'none'
    page.locator('.desktop-menu .about-us-menu > a').hover()
    page.wait_for_timeout(350)
    assert page.locator('.desktop-menu .about-links-panel .sub-menu').evaluate_all('(es)=>es.every(e=>getComputedStyle(e).backgroundColor==="rgba(0, 0, 0, 0)"&&getComputedStyle(e).boxShadow==="none")')
    page.emulate_media(reduced_motion='reduce')
    assert card.evaluate('e=>getComputedStyle(e).translate') == 'none'
    print('PASS card and button hover, About Us surfaces, reduced motion', flush=True)
    browser.close()
