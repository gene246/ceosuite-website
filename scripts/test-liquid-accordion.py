"""Accordion content/state, moving water, keyboard and CSS fallback."""
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as p:
    browser = p.chromium.launch()
    for width, fallback in [(1440, False), (390, False), (390, True)]:
        page = browser.new_page(viewport={'width': width, 'height': 950})
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        if fallback:
            page.add_init_script("const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...args){return type==='webgl'?null:original.call(this,type,...args)}")
        for route in ['conference-facilities', 'serviced-office', 'frequently-asked-questions', 'compare-plans', 'blog/serviced-office-customizing-your-suite-to-reflect-your-brand-2']:
            page.goto(f'http://127.0.0.1:8080/ceosuite/{route}.html', wait_until='domcontentloaded')
            if route == 'frequently-asked-questions':
                page.locator('#Service_Office').click()
            buttons = page.locator('.liquid-accordion:not([inert]) .faq-question .disclosure-button:visible')
            buttons.first.wait_for()
            if buttons.first.get_attribute('aria-expanded') == 'true':
                buttons.first.click()
            buttons.first.click()
            expect(buttons.first).to_have_attribute('aria-expanded', 'true')
            first_id = buttons.first.get_attribute('aria-controls')
            assert page.locator('#'+first_id).evaluate('e=>!e.inert')
            buttons.first.press('ArrowDown')
            expect(buttons.nth(1)).to_be_focused()
            buttons.nth(1).press('Enter')
            expect(buttons.nth(1)).to_have_attribute('aria-expanded', 'true')
            expect(buttons.first).to_have_attribute('aria-expanded', 'false')
            buttons.nth(1).press('Enter')
            expect(buttons.nth(1)).to_have_attribute('aria-expanded', 'false')
            # Interrupt the transition and settle back to an open item.
            buttons.first.click(); buttons.nth(1).click(); buttons.first.click()
            page.wait_for_timeout(600)
            expect(buttons.first).to_have_attribute('aria-expanded', 'true')
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
            if fallback:
                assert page.locator('.liquid-accordion[data-water="off"]').count()
            page.emulate_media(reduced_motion='reduce')
            assert not errors, errors
            print('PASS accordion', width, 'fallback' if fallback else 'water', route, flush=True)
        page.screenshot(path=f'reports/design-draft/accordion-{width}-{fallback}.png')
        page.close()
    browser.close()
