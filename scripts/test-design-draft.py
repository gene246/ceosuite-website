"""Responsive route audit and real partial-navigation checks. No enquiry is sent."""
import asyncio
import argparse
import json
import os
from pathlib import Path
from playwright.async_api import async_playwright

ROOT = Path(__file__).resolve().parents[1]
BASE = os.environ.get('TEST_BASE_URL', 'http://127.0.0.1:8080').rstrip('/')
REPORT = ROOT / 'docs/reports/design-draft'
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--navigation-only', action='store_true', help='Only rerun interactive journeys')
parser.add_argument('--retry-failed', action='store_true', help='Recheck failing route/viewports from the last report')
args = parser.parse_args()


async def run():
    routes = [p.relative_to(ROOT).as_posix() for brand in ['ceosuite', 'workwise']
              for p in (ROOT / brand).rglob('*.html')
              if 'partials' not in p.parts and 'img' not in p.parts]
    if args.navigation_only:
        routes = []
    queue = asyncio.Queue()
    results = []
    if args.retry_failed:
        previous = json.loads((REPORT / 'route-audit.json').read_text())
        results = [r for r in previous if 'error' not in r]
        for row in previous:
            if 'error' in row:
                queue.put_nowait((row['route'], row['width']))
    else:
        for width in [320, 768, 1440]:
            for route in routes:
                queue.put_nowait((route, width))
    async with async_playwright() as pw:
        browser = await pw.chromium.launch()
        context = await browser.new_context(reduced_motion='reduce')
        # Isolate layout from third-party tour/maps availability.
        await context.route('**/*', lambda r: r.continue_() if r.request.url.startswith(BASE) or r.request.url.startswith('data:') else r.abort())

        async def worker():
            page = await context.new_page()
            while not queue.empty():
                route, width = queue.get_nowait()
                try:
                    await page.set_viewport_size({'width': width, 'height': 960})
                    try:
                        await page.goto(f'{BASE}/{route}', wait_until='domcontentloaded')
                    except Exception as exc:
                        if 'ERR_ABORTED' not in str(exc):
                            raise
                        await page.wait_for_load_state('domcontentloaded')
                    await page.wait_for_timeout(300)
                    await page.evaluate('document.fonts.ready')
                    check = await page.evaluate('''() => ({
                        theme: document.documentElement.dataset.theme,
                        sheet: [...document.styleSheets].some(s => s.href?.endsWith('/ivory-theme.css')),
                        overflow: document.documentElement.scrollWidth - innerWidth,
                        title: !!document.querySelector('main'),
                        horizontal: [...document.querySelectorAll('main h1, main h2')].filter(e => {
                            const b=e.getBoundingClientRect();
                            return b.width && b.height && (b.left < -2 || b.right > innerWidth+2) &&
                                !e.closest('.swiper,.office-arc,.office-squeeze,.stagger-track');
                        }).map(e => e.textContent.trim().slice(0,80))
                    })''')
                    assert check['theme'] == 'ivory' and check['sheet'] and check['title'], check
                    assert check['overflow'] <= 1 and not check['horizontal'], check
                    results.append({'route': route, 'width': width, 'passed': True})
                except Exception as exc:
                    results.append({'route': route, 'width': width, 'error': str(exc)})
                queue.task_done()
                if len(results) % 60 == 0:
                    print('Audited', len(results), 'route/viewports', flush=True)
            await page.close()

        await asyncio.gather(*(worker() for _ in range(3)))
        REPORT.mkdir(parents=True, exist_ok=True)
        if results:
            (REPORT / 'route-audit.json').write_text(json.dumps(results, indent=2))
        await context.close()
        # These journeys must retain the original document and its theme.
        page = await browser.new_page(viewport={'width': 1440, 'height': 960}, reduced_motion='reduce')
        await page.goto(BASE + '/ceosuite/index.html', wait_until='domcontentloaded')
        await page.wait_for_function('!!window.BrandNavigation')
        await page.evaluate('window.designDocument = document')
        await page.locator('.desktop-menu a[href*="compare-plans"]').click()
        await page.wait_for_selector('.office-comparison')
        assert await page.evaluate('document === window.designDocument')
        await page.go_back()
        await page.wait_for_selector('.concept-hero')
        assert await page.evaluate('document === window.designDocument')
        await page.locator('.desktop-menu a[href*="contact-us"]').click()
        await page.wait_for_selector('.enquiry-flow')
        assert await page.evaluate('document === window.designDocument')
        for width in [320, 390, 768, 1024, 1920]:
            await page.set_viewport_size({'width': width, 'height': 960})
            assert await page.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
        await page.set_viewport_size({'width': 1440, 'height': 960})
        await page.go_back()
        await page.wait_for_selector('.concept-hero')
        await page.locator('.concept-gallery a').first.click()
        frame_element = page.locator('iframe[data-brand-view="ceosuite"]:visible')
        await frame_element.wait_for()
        office = await (await frame_element.element_handle()).content_frame()
        await office.wait_for_selector('.service-glass-card')
        assert await page.evaluate('document === window.designDocument')
        assert await office.evaluate('document.documentElement.dataset.theme === "ivory"')
        await office.get_by_role('navigation', name='On this page').get_by_role('link', name='Amenities').click()
        await office.locator('.desktop-menu a[href*="contact-us"]').click()
        await office.wait_for_selector('.enquiry-flow')
        await page.go_back()
        await office.wait_for_selector('.service-glass-card')
        await office.locator('.desktop-menu .logo a').first.click()
        await frame_element.wait_for(state='hidden')
        await page.locator('.flow-wise-link').click()
        wise_element = page.locator('iframe[data-brand-view="workwise"]:visible')
        await wise_element.wait_for()
        wise = await (await wise_element.element_handle()).content_frame()
        await wise.wait_for_selector('.concept-hero')
        await wise.locator('.concept-actions a[href*="type=booking"]').click()
        await wise.wait_for_selector('.enquiry-flow')
        await wise.locator('.ef-choice').first.click()
        assert await page.evaluate('document === window.designDocument')
        await page.go_back()
        await wise.wait_for_selector('.concept-hero')
        await page.go_forward()
        await wise.wait_for_selector('.enquiry-flow')
        assert await page.evaluate('document === window.designDocument')
        await page.close()
        # Touch navigation and the photographic controls must remain usable with motion enabled.
        page = await browser.new_page(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
        for brand in ['ceosuite', 'workwise']:
            await page.goto(f'{BASE}/{brand}/index.html', wait_until='domcontentloaded')
            await page.wait_for_timeout(700)
            await page.locator('.header-menu-btn:visible').tap()
            menu = page.locator('.mobile-menu.active')
            await menu.wait_for()
            location_toggle = menu.get_by_role('button', name='Locations', exact=True)
            await location_toggle.tap()
            assert await location_toggle.get_attribute('aria-expanded') == 'true'
            await page.locator('.header-close-btn:visible').tap()
            assert await page.locator('.concept-intro h1').is_visible()
            if brand == 'workwise':
                await page.locator('.concept-gallery button[data-shift="1"]').tap()
                caption = await page.locator('.concept-gallery').bounding_box()
                intro = await page.locator('.concept-intro h1').bounding_box()
                preview = await page.locator('.gallery-preview:visible').first.bounding_box()
                assert preview['y'] + preview['height'] < intro['y'] < caption['y']
        await browser.close()
    failures = [r for r in results if 'error' in r]
    print(json.dumps(failures, indent=2))
    assert not failures, f'{len(failures)} layout failures'
    print(f'PASS {len(results)} route/viewports; partial, legacy, brand and touch navigation/history')


asyncio.run(run())
