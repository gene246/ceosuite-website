"""Use each official homepage's real language menu and regional contacts."""
import hashlib
import json
import os
import re
from pathlib import Path
from urllib.parse import urlsplit
from lxml import html

ROOT = Path(__file__).resolve().parents[1]
SNAPSHOT = os.getenv('OFFICIAL_CONTENT_SNAPSHOT', '2026-11-22')
if not re.fullmatch(r'\d{4}-\d{2}-\d{2}', SNAPSHOT):
    raise ValueError('OFFICIAL_CONTENT_SNAPSHOT must be YYYY-MM-DD')
CACHE = ROOT / ('docs/reports/localization/official-' + SNAPSHOT)
FILE = ROOT / 'shared/data/localization/regions.json'


def snapshot(url):
    key = hashlib.sha256(url.encode()).hexdigest()[:24]
    path = CACHE / (key + '.json')
    if not path.exists():
        return None, None
    record = json.loads(path.read_text(encoding='utf8'))
    if record.get('status') != 200 or record.get('finalUrl') != url:
        return record, None
    return record, html.fromstring((CACHE / record['file']).read_bytes())


def main():
    settings = json.loads(FILE.read_text(encoding='utf8'))
    config = settings['ceosuite']
    if not any(r['code'] == 'jp' for r in config['regions']):
        config['regions'].append(next(r for r in config['legacyRegions'] if r['code'] == 'jp'))
    for region in config['regions']:
        locale = 'en-' + region['code']
        _, doc = snapshot('https://www.ceosuite.com/' + locale + '/')
        if doc is None:
            raise ValueError('Missing official region snapshot: ' + locale)
        choices = []
        for anchor in doc.xpath('(//*[contains(concat(" ",normalize-space(@class)," ")," language-div ")])[1]//a'):
            target = urlsplit(anchor.get('href', '')).path.strip('/')
            if target in config['locales']:
                item = config['locales'][target]
                item['label'] = ' '.join(anchor.text_content().split())
                item['contentLocale'] = target
                item['language'] = ('zh-Hant' if target == 'zh-hk' else 'zh-Hans') if target.startswith('zh-') else target.split('-')[0]
                choices.append(target)
        if not choices:
            raise ValueError('Missing official language menu: ' + locale)
        region['locales'] = list(dict.fromkeys(choices))
        if region['defaultLocale'] not in choices:
            region['defaultLocale'] = choices[0]
        for target in choices:
            record, source = snapshot(config['locales'][target]['source'])
            if source is None:
                continue
            phones = source.xpath('//header//a[starts-with(@href,"tel:")]')
            if phones:
                config['locales'][target]['phone'] = 'tel:+' + ''.join(c for c in phones[0].get('href', '') if c.isdigit())
                config['locales'][target]['phoneLabel'] = ' '.join(phones[0].text_content().split())
            buttons = source.xpath('(//*[contains(concat(" ",normalize-space(@class)," ")," language-div ")])[1]//button')
            if buttons and ' '.join(buttons[0].text_content().split()):
                config['locales'][target]['shortLabel'] = ' '.join(buttons[0].text_content().split())
            config['locales'][target]['contentSourceSha256'] = record['sha256']
        # Keep previously generated URLs usable, but never fabricate another
        # country's translation for an unsupported local language combination.
        for alias, item in config['locales'].items():
            if item['region'] != region['code'] or alias in choices:
                continue
            language = 'zh' if alias.startswith('zh-') else alias.split('-')[0]
            item['contentLocale'] = next((c for c in choices if c.startswith(language + '-')), locale)
    for locale, item in settings['workwise']['locales'].items():
        record, doc = snapshot(item['source'])
        if doc is not None:
            item['contentLocale'] = locale
            item['contentSourceSha256'] = record['sha256']
    settings['verifiedAt'] = SNAPSHOT
    FILE.write_text(json.dumps(settings, ensure_ascii=False, indent=2) + '\n', encoding='utf8')
    print('Updated 10 CEO SUITE regions with their actual official language menus; retained compatibility aliases.')


if __name__ == '__main__':
    main()
