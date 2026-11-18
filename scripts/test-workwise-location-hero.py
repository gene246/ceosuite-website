"""Verify shared location hero layout, localized booking links and contact controls."""
import json, os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
BASE = os.getenv('TEST_BASE_URL', 'http://127.0.0.1:5500').rstrip('/')
locales = json.loads((ROOT/'shared/data/localization/regions.json').read_text(encoding='utf-8'))['workwise']['locales']
with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page()
    page.route('https://**/*', lambda r: r.continue_() if r.request.url.startswith(BASE+'/') else r.abort())
    for locale in locales:
        for slug in ['nan-fung-tower', 'work-wise-hong-kong-2']:
            page.goto(f'{BASE}/workwise/{locale}/location/{slug}/', wait_until='domcontentloaded')
            page.keyboard.press('Escape')
            page.wait_for_function("document.documentElement.dataset.localeReady==='true' && document.querySelector('.ww-location-hero h1')")
            hero = page.locator('.ww-location-hero')
            assert hero.locator('h1').count() == 1
            page.wait_for_function("[...document.querySelectorAll('.ww-location-hero-media img')].every(i=>i.complete&&i.naturalWidth>0)")
            tour = hero.locator('.ww-location-actions > .ww-button')
            assert tour.count() == 1
            assert f'/workwise/{locale}/' in tour.get_attribute('href')
            assert page.request.get(tour.get_attribute('href')).ok
            if slug == 'work-wise-hong-kong-2':
                assert hero.locator('a[href^="tel:"]').count() == 2
                assert hero.locator('a[href^="mailto:"]').count() == 1
                assert hero.locator('[data-contact="whatsapp"]').count() == 1
            for width in [1440, 900, 768, 390, 320]:
                page.set_viewport_size({'width': width, 'height': 900})
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'), (locale, slug, width)
                assert hero.locator('.ww-location-actions > a').evaluate_all("els=>els.every(e=>{const r=e.getBoundingClientRect();return r.width>=44&&r.height>=44&&r.left>=0&&r.right<=innerWidth})"), (locale, slug, width)
                assert hero.locator('.ww-location-hero-copy').evaluate("e=>{const a=e.getBoundingClientRect(),b=document.querySelector('.ww-location-hero-media').getBoundingClientRect();return innerWidth>850?a.right<=b.left+1:a.bottom<=b.top+1}"), (locale, slug, width)
            page.evaluate("window.dispatchEvent(new Event('brand:visit'))")
            assert tour.count() == 1
        print('PASS', locale, 'both heroes / five widths / images / links / remount', flush=True)
    page.set_viewport_size({'width': 1440, 'height': 1000})
    tour.hover()
    page.wait_for_timeout(300)
    assert float(tour.evaluate('e=>getComputedStyle(e).scale')) > 1
    page.mouse.down()
    page.wait_for_timeout(300)
    assert float(tour.evaluate('e=>getComputedStyle(e).scale')) < 1
    page.mouse.move(0, 0)
    page.mouse.up()
    page.emulate_media(reduced_motion='reduce')
    assert float(tour.evaluate('e=>getComputedStyle(e).transitionDuration').rstrip('s')) <= .00001
    assert tour.evaluate('e=>getComputedStyle(e).scale') == '1'
    print('PASS hover, press and reduced motion', flush=True)
    browser.close()
