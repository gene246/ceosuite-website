"""Disclosure state, keyboard navigation, solid surfaces and reduced motion."""
import os
from playwright.sync_api import sync_playwright, expect

BASE = os.environ.get('SITE_URL', 'http://127.0.0.1:8084').rstrip('/')
ROUTES = [
    'ceosuite/conference-facilities.html',
    'ceosuite/serviced-office.html',
    'ceosuite/frequently-asked-questions.html',
    'ceosuite/compare-plans.html',
    'ceosuite/careers.html',
    'workwise/faqs.html',
]

with sync_playwright() as p:
    browser = p.chromium.launch()
    for width in (1440, 768, 390):
        page = browser.new_page(viewport={'width': width, 'height': 950})
        for route in ROUTES:
            errors = []
            listener = lambda error: errors.append(str(error))
            page.on('pageerror', listener)
            page.goto(f'{BASE}/{route}', wait_until='domcontentloaded')
            skip = page.get_by_role('button', name='Skip Intro')
            # The intro may dismiss itself between visibility and a click.
            expect(skip).not_to_be_visible(timeout=15000)
            if route == 'ceosuite/frequently-asked-questions.html':
                page.locator('#Service_Office').click()
            buttons = page.locator('.plain-disclosure:not([inert] *) :is(.disclosure-button,button.faq-question,.accordion__trigger):visible')
            buttons.first.wait_for()
            if buttons.first.get_attribute('aria-expanded') == 'true':
                buttons.first.click()
            buttons.first.click()
            expect(buttons.first).to_have_attribute('aria-expanded', 'true')
            panel_id = buttons.first.get_attribute('aria-controls')
            assert page.locator('#' + panel_id).evaluate('e => !e.inert')
            buttons.first.press('ArrowDown')
            expect(buttons.nth(1)).to_be_focused()
            buttons.nth(1).press('Enter')
            expect(buttons.nth(1)).to_have_attribute('aria-expanded', 'true')
            expect(buttons.first).to_have_attribute('aria-expanded', 'false')
            buttons.nth(1).press('Enter')
            expect(buttons.nth(1)).to_have_attribute('aria-expanded', 'false')
            buttons.first.click()
            buttons.nth(1).click()
            buttons.first.click()
            page.wait_for_timeout(400)
            expect(buttons.first).to_have_attribute('aria-expanded', 'true')
            card = buttons.first.locator('xpath=ancestor::*[contains(concat(" ", normalize-space(@class), " "), " plain-disclosure ")][1]')
            assert card.evaluate('e => getComputedStyle(e).backdropFilter') == 'none'
            assert page.locator('.accordion-water,.accordion-pool,.accordion-glass').count() == 0
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1')
            page.emulate_media(reduced_motion='reduce')
            buttons.first.hover()
            assert card.evaluate('e => getComputedStyle(e).transform') == 'none'
            page.emulate_media(reduced_motion='no-preference')
            assert not errors, errors
            page.remove_listener('pageerror', listener)
            print('PASS accordion', width, route, flush=True)
        page.close()
    browser.close()
