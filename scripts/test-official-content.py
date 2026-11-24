"""Verify official locale copy inside the retained UI, without sending enquiries."""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
BASE = os.getenv('VA_BASE_URL', 'http://127.0.0.1:8084').rstrip('/')
DATA = ROOT / 'shared/data/official-content'
SETTINGS = json.loads((ROOT / 'shared/data/localization/regions.json').read_text(encoding='utf8'))
OUTPUT = ROOT / 'docs/reports/localization/official-2026-11-22/browser-verification.json'
normal = lambda value: ' '.join(value.split())


def main():
    results, errors = [], []
    routes = [('ceosuite', locale, '/' + locale + '/') for region in SETTINGS['ceosuite']['regions'] for locale in region['locales']]
    routes += [('workwise', locale, '/workwise/' + locale + '/') for locale in SETTINGS['workwise']['regions'][0]['locales']]
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        page = browser.new_page()
        # External tours are unrelated to copy checks and can keep networkidle
        # open. The existing local images, styles, scripts and fonts still load.
        page.route('https://**/*', lambda route: route.abort())
        page.on('pageerror', lambda error: errors.append(str(error)))
        for width in (1440, 390):
            page.set_viewport_size({'width': width, 'height': 900})
            for brand, locale, route in routes:
                response = page.goto(BASE + route, wait_until='domcontentloaded')
                assert response.status == 200, (route, response.status)
                page.locator('html[data-locale-ready="true"]').wait_for(timeout=15000)
                # A live timer also guards against self-triggering translation
                # observers starving the browser event loop.
                page.wait_for_timeout(180)
                pack = json.loads((DATA / brand / 'index.json').read_text(encoding='utf8'))
                variant = pack['variants'][locale]
                selector = '#home-title' if brand == 'ceosuite' else '#ww-home-title'
                expected = next(rule['text'] for rule in variant['rules'] if rule['target'] == selector)
                assert normal(page.locator(selector).text_content()) == expected, (route, 'hero copy')
                for rule in variant['rules']:
                    if rule.get('format') == 'price' and page.locator(rule['target']).count():
                        assert normal(page.locator(rule['target']).first.text_content()) == rule['text'], (route, 'published price')
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), (route, width, 'overflow')
                if brand == 'ceosuite':
                    assert page.locator('header .regional-menu-item').count() == 2, (route, 'retained location menu')
                    comparison = page.locator('header a[href*="/compare-plans/"]')
                    assert comparison.count() >= 1, (route, 'comparison control destination')
                results.append({'route': route, 'width': width, 'heroMatches': True, 'overflow': False})
            print(f'PASS {width}px: {len(routes)} official country/language homepages', flush=True)
        page.set_viewport_size({'width': 1440, 'height': 900})
        for locale in SETTINGS['workwise']['regions'][0]['locales']:
            page.goto(BASE + '/workwise/' + locale + '/', wait_until='domcontentloaded')
            page.locator('html[data-locale-ready="true"]').wait_for(timeout=15000)
            intro = page.locator('.ww-intro button')
            if intro.count():
                intro.click()
            variant = json.loads((DATA / 'workwise/index.json').read_text(encoding='utf8'))['variants'][locale]
            for key in ('coworking', 'private-offices', 'meeting-room', 'virtual-office'):
                page.locator('[data-space-tab="' + key + '"]').click()
                expected = next(rule['text'] for rule in variant['rules'] if rule['target'] == '[data-space-title]' and key + '"' in rule.get('when', ''))
                expect(page.locator('[data-space-title]')).to_have_text(expected)
            print('PASS Work Wise tabs:', locale, flush=True)
        for route in ('/zh-sg/frequently-asked-questions/', '/workwise/zh-hk/faqs/'):
            page.goto(BASE + route, wait_until='domcontentloaded')
            page.locator('html[data-locale-ready="true"]').wait_for(timeout=15000)
            brand = 'workwise' if route.startswith('/workwise/') else 'ceosuite'
            locale = 'zh-hk' if brand == 'workwise' else 'zh-sg'
            file = 'faqs.json' if brand == 'workwise' else 'frequently-asked-questions.json'
            variant = json.loads((DATA / brand / file).read_text(encoding='utf8'))['variants'][locale]
            expected = next(row['value'] for row in variant['attributes'] if row['identity'] == 'faqSearch' and row['attribute'] == 'placeholder')
            expect(page.locator('#faqSearch')).to_have_attribute('placeholder', expected)
        print('PASS native FAQ placeholders after the UI initializes', flush=True)
        page.goto(BASE + '/zh-sg/', wait_until='domcontentloaded')
        page.locator('html[data-locale-ready="true"]').wait_for(timeout=15000)
        page.evaluate('window.__copyNavigationCheck=true')
        contact = json.loads((DATA / 'ceosuite/contact-us.json').read_text(encoding='utf8'))['variants']['zh-sg']
        page.evaluate("BrandNavigation.visit(SiteLocale.link('contact-us.html'))")
        expect(page.locator('html')).to_have_attribute('data-official-source', contact['url'])
        assert page.evaluate('window.__copyNavigationCheck === true'), 'retained-shell navigation'
        page.evaluate("BrandNavigation.visit(SiteLocale.link('index.html'))")
        home = json.loads((DATA / 'ceosuite/index.json').read_text(encoding='utf8'))['variants']['zh-sg']
        expect(page.locator('html')).to_have_attribute('data-official-source', home['url'])
        expected = next(rule['text'] for rule in home['rules'] if rule['target'] == '#home-title')
        expect(page.locator('#home-title')).to_have_text(expected)
        assert page.evaluate('window.__copyNavigationCheck === true'), 'restored original page'
        print('PASS page-specific copy after retained-shell navigation and restoration', flush=True)
        assert not errors, errors
        browser.close()
    OUTPUT.write_text(json.dumps({'pages': results, 'tabLocales': 3, 'retainedShellNavigation': True, 'pageErrors': errors}, ensure_ascii=False, indent=2) + '\n', encoding='utf8')
    print('PASS official copy, working translated controls, and browser liveness', flush=True)


if __name__ == '__main__':
    main()
