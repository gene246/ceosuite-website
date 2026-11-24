"""Capture current official pages and advertised translations; never import executable code.

Snapshots are kept in ignored docs/reports/localization. A dated manifest records exact
response destinations and hashes, including missing/redirected translations.
"""
import concurrent.futures
import hashlib
import json
import os
import re
import time
from pathlib import Path
from urllib.parse import urlsplit, urljoin
from urllib.request import Request, urlopen
from urllib.error import HTTPError
from lxml import html

ROOT = Path(__file__).resolve().parents[1]
SNAPSHOT = os.getenv('OFFICIAL_CONTENT_SNAPSHOT', '2026-11-22')
if not re.fullmatch(r'\d{4}-\d{2}-\d{2}', SNAPSHOT):
    raise ValueError('OFFICIAL_CONTENT_SNAPSHOT must be YYYY-MM-DD')
CACHE = ROOT / ('docs/reports/localization/official-' + SNAPSHOT)
CACHE.mkdir(parents=True, exist_ok=True)
ROUTES = json.loads((ROOT / 'shared/data/localization/routes.json').read_text(encoding='utf8'))
MANIFEST = CACHE / 'manifest.json'


def fetch(url):
    key = hashlib.sha256(url.encode()).hexdigest()[:24]
    record = CACHE / (key + '.json')
    if record.exists():
        return json.loads(record.read_text(encoding='utf8'))
    result = {'url': url, 'capturedAt': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())}
    for attempt in range(3):
        try:
            with urlopen(Request(url, headers={'User-Agent': 'Mozilla/5.0 (compatible; content-parity-review)'}), timeout=35) as response:
                data = response.read()
                result.update(status=response.status, finalUrl=response.url, sha256=hashlib.sha256(data).hexdigest(), file=key + '.html')
            (CACHE / result['file']).write_bytes(data)
            break
        except Exception as error:
            result.update(status=getattr(error, 'code', 0), error=str(error))
            if isinstance(error, HTTPError) and error.code in (404, 410):
                break
            time.sleep(attempt + 1)
    record.write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n', encoding='utf8')
    return result


def source_url(brand, locale, row):
    return 'https://www.ceosuite.com/' + ('workwise/' if brand == 'workwise' else '') + locale + '/' + (row['slug'] + '/' if row['slug'] else '') + ('?' + row['query'] if row['query'] else '')


def valid_page(record, expected):
    return record.get('status') == 200 and urlsplit(record.get('finalUrl', '')).path.rstrip('/') == urlsplit(expected).path.rstrip('/')


def capture_base(job):
    brand, internal, row = job
    url = source_url(brand, 'en-sg' if brand == 'ceosuite' else 'en-hk', row)
    result = fetch(url)
    return brand, internal, result


def main():
    jobs = [(b, p, r) for b, rows in ROUTES.items() for p, r in rows.items()]
    pages = {b: {} for b in ROUTES}
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        for i, (brand, internal, record) in enumerate(pool.map(capture_base, jobs), 1):
            pages[brand][internal] = {'base': record, 'locales': {}}
            if i % 10 == 0:
                print(f'Base pages {i}/{len(jobs)}', flush=True)
    translations = {}
    for brand, rows in pages.items():
        for internal, item in rows.items():
            base = item['base']
            if base.get('status') != 200 or not base.get('file'):
                continue
            doc = html.fromstring((CACHE / base['file']).read_bytes())
            base_locale = 'en-sg' if brand == 'ceosuite' else 'en-hk'
            item['locales'][base_locale] = base
            for node in doc.xpath('//link[@hreflang]'):
                locale, url = node.get('hreflang'), urljoin(base['url'], node.get('href', ''))
                if locale in ('en', 'x-default') or not url.startswith('https://www.ceosuite.com/'):
                    continue
                parts = urlsplit(url).path.strip('/').split('/')
                expected_prefix = ['workwise', locale] if brand == 'workwise' else [locale]
                if parts[:len(expected_prefix)] != expected_prefix:
                    continue
                # A real translation may have a different slug. Only reject a
                # homepage advertised as an alternate for a substantive page.
                if ROUTES[brand][internal]['slug'] and len(parts) == len(expected_prefix):
                    continue
                if ROUTES[brand][internal]['query']:
                    url = url.split('?', 1)[0] + '?' + ROUTES[brand][internal]['query']
                translations.setdefault(url, []).append((brand, internal, locale))
    pending = list(translations)
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        for i, record in enumerate(pool.map(fetch, pending), 1):
            for brand, internal, locale in translations[record['url']]:
                pages[brand][internal]['locales'][locale] = record
            if i % 50 == 0:
                print(f'Country/language pages {i}/{len(pending)}', flush=True)
                MANIFEST.write_text(json.dumps(pages, ensure_ascii=False, indent=2) + '\n', encoding='utf8')
    MANIFEST.write_text(json.dumps(pages, ensure_ascii=False, indent=2) + '\n', encoding='utf8')
    print('Complete:', len(jobs), 'base routes;', len(pending), 'advertised country/language pages', flush=True)


if __name__ == '__main__':
    main()
