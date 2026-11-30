"""Check region names in the shared navbar across both brands' locale editions."""
import json
import os
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

from playwright.sync_api import sync_playwright

BASE = os.getenv('TEST_BASE_URL', 'http://127.0.0.1:8080').rstrip('/')
ROOT = Path(__file__).resolve().parents[1]
SETTINGS = json.loads((ROOT / 'shared/data/localization/regions.json').read_bytes())
COUNTRIES = SETTINGS['ceosuite']['regions']
LOCATIONS = '.location-country-label'


def verify_ceosuite(page, path, locale):
    options = page.locator('#regional-region a.regional-option')
    labels = options.locator('.regional-option-label').all_text_contents()
    assert len(labels) == len(set(labels)) == len(COUNTRIES), (path, labels)
    by_code = dict(zip(
        [Path(src).stem for src in options.locator('img').evaluate_all(
            'images => images.map(image => image.getAttribute("src"))'
        )],
        labels,
        strict=True,
    ))
    assert set(by_code) == {region['code'] for region in COUNTRIES}, (path, by_code)

    expected_codes = ['sg', 'hk', 'kr', 'my', 'id', 'ph', 'th', 'vn', 'cn']
    if locale.endswith('-cn'):
        expected_codes.remove('hk')
    expected = [by_code[code] for code in expected_codes]
    for viewport in ('desktop', 'mobile'):
        menu = page.locator(f'#region-options-{viewport}')
        actual = menu.locator(LOCATIONS).all_text_contents()
        assert actual == expected, (path, viewport, actual, expected)
        if viewport == 'desktop':
            left_codes = ['sg', 'kr', 'my', 'id', 'ph'] if locale.endswith('-cn') else ['sg', 'hk', 'kr', 'my', 'id']
            left = menu.locator('[data-column=left]').locator(LOCATIONS).all_text_contents()
            right = menu.locator('[data-column=right]').locator(LOCATIONS).all_text_contents()
            assert left == [by_code[code] for code in left_codes], (path, left)
            assert right == [by_code[code] for code in expected_codes if code not in left_codes], (path, right)
        else:
            assert menu.locator('[data-column]').count() == 0, path
        cities = menu.locator('a').evaluate_all(
            'links => links.map(link => [link.href, link.textContent.trim()])'
        )
        destinations = [parse_qs(urlsplit(url).query)['ceo_loc'][0] for url, _ in cities]
        assert len(destinations) == len(set(destinations)) == 12, (path, viewport, destinations)
        hong_kong_group = menu.locator('li:has(> .location-country-label)').filter(
            has=page.locator('a[href*="ceo_loc=hong-kong"]')
        ).locator(':scope > .location-country-label')
        expected_group = by_code['cn' if locale.endswith('-cn') else 'hk']
        assert hong_kong_group.text_content() == expected_group, (path, viewport, hong_kong_group.text_content(), expected_group)
        if locale.startswith('en-'):
            assert dict(zip(destinations, [name for _, name in cities]))['singapore'] == 'Singapore', path


with sync_playwright() as playwright:
    browser = playwright.chromium.launch()
    context = browser.new_context(reduced_motion='reduce')
    origin = urlsplit(BASE).netloc
    context.route('**/*', lambda route: route.abort() if
                  urlsplit(route.request.url).netloc != origin or
                  route.request.resource_type in ('image', 'media', 'font')
                  else route.continue_())
    page = context.new_page()
    for brand in ('ceosuite', 'workwise'):
        for locale in SETTINGS[brand]['locales']:
            prefix = f'/{locale}/' if brand == 'ceosuite' else f'/workwise/{locale}/'
            inner = 'contact-us/' if brand == 'ceosuite' else 'get-in-touch/'
            paths = [prefix, prefix + inner]
            if brand == 'ceosuite' and locale in ('en-hk', 'zh-hk'):
                paths.append(prefix + 'location-listing/?ceo_loc=hong-kong')
            for path in paths:
                response = page.goto(BASE + path, wait_until='domcontentloaded')
                assert response and response.ok, path
                page.locator('html[data-locale-ready=true]').wait_for(state='attached')
                if brand == 'ceosuite':
                    verify_ceosuite(page, path, page.locator('html').get_attribute('data-locale'))
                else:
                    assert page.locator('.ww-header .regional-fixed-region img[src$="/hk.svg"]').count() == 1, path
                    assert page.locator('#regional-region').count() == 0, path
                    links = page.locator('.ww-nav details:nth-of-type(2) a').evaluate_all(
                        'links => links.map(link => [link.href, link.textContent.trim()])'
                    )
                    destinations = {url for url, _ in links}
                    labels = {label for _, label in links}
                    assert len(links) == len(destinations) == len(labels) == 3, (path, links)
            print('PASS', brand, locale, flush=True)
    browser.close()
