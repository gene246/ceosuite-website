"""Check shared controls and enquiry layouts in every configured locale."""
import json, os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

BASE = os.getenv('TEST_BASE_URL', 'http://localhost:8080').rstrip('/')
ROOT = Path(__file__).resolve().parents[1]
REGIONS = json.loads((ROOT / 'shared/data/localization/regions.json').read_text(encoding='utf-8'))
failures = []
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    context = browser.new_context(viewport={'width': 320, 'height': 850}, reduced_motion='reduce', is_mobile=True, has_touch=True)
    context.route('https://**/*', lambda r: r.abort())
    page = context.new_page()
    def layout(label):
        for width in (320, 390, 768):
            page.set_viewport_size({'width': width, 'height': 850})
            page.wait_for_timeout(60)
            if page.evaluate('document.documentElement.scrollWidth > innerWidth + 1'):
                failures.append((label, width, 'page overflow'))
            bad = page.locator('.enquiry-flow button:visible, .ef-schedule-card:visible').evaluate_all('''es => es.filter(e => {
                const r=e.getBoundingClientRect(); return r.width && (r.left < -1 || r.right > innerWidth+1 || e.scrollWidth > e.clientWidth+2);
            }).map(e => ({text:e.textContent.trim(),cls:e.className}))''')
            if bad: failures.append((label, width, bad))
    def visit(path):
        page.goto(BASE + path, wait_until='domcontentloaded')
        page.wait_for_function("document.documentElement.dataset.localeReady==='true'")
        page.keyboard.press('Escape')
    for brand in ('ceosuite', 'workwise'):
        for locale in REGIONS[brand]['locales']:
            if os.getenv('TEST_LOCALES') and brand + ':' + locale not in os.environ['TEST_LOCALES'].split(','):
                continue
            prefix = f'/{locale}' if brand == 'ceosuite' else f'/workwise/{locale}'
            enquiry = '/contact-us/' if brand == 'ceosuite' else '/get-in-touch/'
            visit(prefix + enquiry + '?type=tour#enquiry')
            for step in range(2):
                layout(prefix + ': choice ' + str(step))
                expect(page.locator('.ef-choice[aria-pressed="true"]')).to_have_count(0)
                expect(page.locator('.ef-choice').first.locator('.ef-motion-fill')).to_have_count(1)
                page.locator('.ef-choice').first.click()
            expect(page.locator('.ef-schedule-card')).to_be_visible()
            layout(prefix + ': calendar')
            page.locator('.ef-schedule-day:not(:disabled)').first.click()
            page.locator('.ef-schedule-slot:not(:disabled)').first.click()
            page.locator('.ef-footer .ef-primary').click()
            layout(prefix + ': details')
            page.locator('input[name="name"], #ef-name').first.fill('Mobile verification')
            page.locator('.ef-footer .ef-primary').click()
            expect(page.locator('.ef-send button')).to_have_count(2)
            layout(prefix + ': review')
            page.set_viewport_size({'width': 320, 'height': 850})
            assert page.locator('.ef-review td:not(.ef-review-action)').first.bounding_box()['width'] >= 150, prefix
            assert page.locator('.ef-review button').first.evaluate('e=>parseFloat(getComputedStyle(e).borderRadius)') >= 10, prefix
            page.locator('.ef-review button').first.click()
            layout(prefix + ': edit')
            routes = ('office-services', 'frequently-asked-questions', 'blog', 'news', 'careers') if brand == 'ceosuite' else ('faqs', 'blogs', 'spaces', 'location')
            if os.getenv('TEST_ENQUIRY_ONLY'):
                routes = ()
            for route in routes:
                visit(prefix + '/' + route + '/')
                layout(prefix + '/' + route)
            print('PASS checked', brand, locale, flush=True)
    browser.close()
assert not failures, json.dumps(failures, ensure_ascii=True, indent=2)
print('PASS all configured locale layouts at 320, 390 and 768px')
