"""Verify brand fill, press feedback and directional steps after translation."""
import json, os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

BASE = os.getenv('TEST_BASE_URL', 'http://localhost:8080').rstrip('/')
regions = json.loads((Path(__file__).resolve().parents[1] / 'shared/data/localization/regions.json').read_text(encoding='utf-8'))
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    context = browser.new_context(viewport={'width': 390, 'height': 850}, reduced_motion='no-preference')
    context.route('https://**/*', lambda r: r.abort())
    context.add_init_script('''window.stepMotion=[];const original=Element.prototype.animate;
        Element.prototype.animate=function(k,o){if(this.classList.contains('ef-body'))stepMotion.push(k);return original.call(this,k,o)}''')
    page = context.new_page()
    cdp = context.new_cdp_session(page)
    cdp.send('DOM.enable'); cdp.send('CSS.enable')
    for brand in ('ceosuite', 'workwise'):
        for locale in regions[brand]['locales']:
            path = f'/{locale}/contact-us/' if brand == 'ceosuite' else f'/workwise/{locale}/get-in-touch/'
            page.goto(BASE + path + '?type=tour#enquiry', wait_until='domcontentloaded')
            page.wait_for_function("document.documentElement.dataset.localeReady==='true'")
            page.keyboard.press('Escape'); page.wait_for_timeout(650)
            choice = page.locator('.ef-choice').first
            choice.evaluate("e=>e.dataset.testFill='true'")
            root = cdp.send('DOM.getDocument')['root']['nodeId']
            node = cdp.send('DOM.querySelector', {'nodeId': root, 'selector': '[data-test-fill]'})['nodeId']
            cdp.send('CSS.forcePseudoState', {'nodeId': node, 'forcedPseudoClasses': ['hover']})
            page.wait_for_timeout(500)
            assert choice.evaluate('e=>getComputedStyle(e).color') == 'rgb(255, 255, 255)', (brand, locale)
            fill = choice.locator('.ef-motion-fill')
            expected = 'rgb(119, 43, 53)' if brand == 'ceosuite' else 'rgb(41, 36, 106)'
            assert fill.evaluate('e=>getComputedStyle(e).backgroundColor') == expected
            assert '150%' in fill.evaluate('e=>getComputedStyle(e).clipPath')
            cdp.send('CSS.forcePseudoState', {'nodeId': node, 'forcedPseudoClasses': ['hover', 'active']})
            page.wait_for_timeout(350)
            assert float(choice.evaluate('e=>getComputedStyle(e).scale')) < 1
            cdp.send('CSS.forcePseudoState', {'nodeId': node, 'forcedPseudoClasses': []})
            choice.click(); page.wait_for_function('!document.querySelector(".ef-departing")')
            assert page.evaluate("stepMotion.some(k=>k[0].transform==='translateX(48px)')")
            page.locator('.ef-footer button').first.click()
            page.wait_for_function('!document.querySelector(".ef-departing")')
            assert page.evaluate("stepMotion.some(k=>k[0].transform==='translateX(-48px)')")
            expect(page.locator('.ef-choice[aria-pressed="true"]')).to_have_count(0)
            print('PASS localized fill, press, forward/back', brand, locale, flush=True)
    browser.close()
