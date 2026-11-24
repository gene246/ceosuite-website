"""Content-only bindings between the retained theme and captured official pages.

HTML/CSS/scripts are never copied from the remote site. Only escaped text and
selected metadata are emitted. Bindings are structural or exact-text matches;
unmatched text is reported for explicit component bindings, never guessed.
"""
import argparse
import concurrent.futures
import importlib.util
import difflib
import hashlib
import html as entities
import json
import os
import re
import time
from collections import defaultdict
from pathlib import Path
from urllib.parse import urlsplit, unquote
from lxml import html

ROOT = Path(__file__).resolve().parents[1]
SNAPSHOT = os.getenv('OFFICIAL_CONTENT_SNAPSHOT', '2026-11-22')
if not re.fullmatch(r'\d{4}-\d{2}-\d{2}', SNAPSHOT):
    raise ValueError('OFFICIAL_CONTENT_SNAPSHOT must be YYYY-MM-DD')
CACHE = ROOT / ('docs/reports/localization/official-' + SNAPSHOT)
DATA = ROOT / 'shared/data/official-content'
TOKEN = re.compile(r'<!--[\s\S]*?-->|<(script|style)\b(?:"[^"]*"|\x27[^\x27]*\x27|[^\x27">])*?>[\s\S]*?</\1\s*>|<(?:"[^"]*"|\x27[^\x27]*\x27|[^\x27">])*>|[^<]+', re.I)
SKIP = {'script', 'style', 'svg', 'noscript', 'textarea'}
# Factual local corrections must not be overwritten by upstream legal templates.
PRIVACY_CORRECTIONS = {
    'To respond to website enquiries about our products and services.',
    'This Privacy Policy remains in effect, subject to changes posted on this page.',
    'If you have any questions about this Privacy Policy, please use the contact options on this website.',
}
spec = importlib.util.spec_from_file_location('official_bindings', ROOT / 'scripts/official-content-bindings.py')
custom = importlib.util.module_from_spec(spec)
spec.loader.exec_module(custom)


def norm(text):
    return ' '.join((text or '').split())


def template_hash(source):
    # Git/hosting checkouts may use LF while Windows editors use CRLF. Neither
    # changes the HTML token identities used by the content patches.
    return hashlib.sha256(source.replace('\r\n', '\n').replace('\r', '\n').encode()).hexdigest()


def tokens(source):
    result = [m.group() for m in TOKEN.finditer(source)]
    if ''.join(result) != source:
        raise ValueError('Tokenizer must retain every byte of template markup')
    return result


def slots(source, locate=True):
    doc = html.fromstring(source)
    # Cloudflare email protection is content encoding. Decode it at capture
    # processing time instead of importing its executable decoder script.
    for element in (doc.xpath('//*[@data-cfemail]') if not locate else []):
        encoded = element.get('data-cfemail', '')
        try:
            data = bytes.fromhex(encoded)
            address = ''.join(chr(value ^ data[0]) for value in data[1:])
            element.text = address
        except (ValueError, IndexError):
            pass
    result = []
    counts = defaultdict(int)
    for scope in doc.xpath('//header[not(ancestor::header)] | //main | //footer[not(ancestor::footer)]'):
        blocks = list(scope) if scope.tag == 'main' else [scope]
        for block in blocks:
            if not isinstance(block.tag, str) or block.tag in SKIP:
                continue
            name = scope.tag + ':' + (block.get('block-name') or block.get('class', '').split(' ')[0] if scope.tag == 'main' else '')
            counts[name] += 1
            name += ':' + str(counts[name])
            blockpath = block.getroottree().getpath(block)
            for text in block.xpath('.//text()'):
                parent = text.getparent()
                owner = parent.getparent() if text.is_tail else parent
                if owner is None or any(n.tag in SKIP or n.get('aria-hidden') == 'true' for n in [owner, *owner.iterancestors()]):
                    continue
                anchor = next((a for a in [owner, *owner.iterancestors()] if a.tag == 'a'), None)
                if anchor is not None and re.search(r'(?:^|/)compare-plans\.html(?:[?#]|$)', anchor.get('href', '')):
                    # This retained comparison control has no official nav
                    # equivalent; do not rename it after the Partners link.
                    continue
                value = norm(str(text))
                if not value:
                    continue
                key = parent.getroottree().getpath(parent)[len(blockpath):] + (':tail' if text.is_tail else ':text')
                result.append({'text': value, 'raw': str(text), 'key': (name, key), 'tag': owner.tag, 'owner': owner})
    # Locate every DOM string in the unchanged lexical token stream. This keeps
    # all original tags, style attributes, event hooks, and whitespace intact.
    if not locate:
        return doc, result
    stream = [(i, norm(entities.unescape(t))) for i, t in enumerate(tokens(source)) if not t.startswith('<') and norm(entities.unescape(t))]
    at = 0
    for row in result:
        found = next((j for j in range(at, len(stream)) if stream[j][1] == row['text']), None)
        if found is not None:
            row['token'] = stream[found][0]
            at = found + 1
    return doc, result


def align(left, right):
    """Stable block paths and sequence anchors; ambiguous inserts remain unbound."""
    result = {}
    lb, rb = defaultdict(list), defaultdict(list)
    for i, row in enumerate(left):
        lb[row['key'][0]].append(i)
    for i, row in enumerate(right):
        rb[row['key'][0]].append(i)
    for block, ids in lb.items():
        others = rb.get(block, [])
        if not others:
            continue
        a, b = [left[i]['text'] for i in ids], [right[i]['text'] for i in others]
        matcher = difflib.SequenceMatcher(None, a, b, autojunk=False)
        for kind, a1, a2, b1, b2 in matcher.get_opcodes():
            if kind == 'equal' or (kind == 'replace' and a2 - a1 == b2 - b1):
                for i, j in zip(ids[a1:a2], others[b1:b2]):
                    if left[i]['tag'] == right[j]['tag']:
                        result[i] = j
        bykey = {right[j]['key']: j for j in others}
        for i in ids:
            if i in result:
                continue
            j = bykey.get(left[i]['key'])
            if j is not None and left[i]['tag'] == right[j]['tag'] and (left[i]['text'] == right[j]['text'] or len(ids) == len(others)):
                result[i] = j
    exact = defaultdict(list)
    for j, row in enumerate(right):
        exact[row['text']].append(j)
    for i, row in enumerate(left):
        if i not in result and len(exact[row['text']]) == 1:
            result[i] = exact[row['text']][0]
    return result


def manifests():
    if (CACHE / 'manifest.json').exists():
        return json.loads((CACHE / 'manifest.json').read_text(encoding='utf8'))
    routes = json.loads((ROOT / 'shared/data/localization/routes.json').read_text(encoding='utf8'))
    result = {b: {} for b in routes}
    for b, rows in routes.items():
        for page, row in rows.items():
            url = 'https://www.ceosuite.com/' + ('workwise/en-hk/' if b == 'workwise' else 'en-sg/') + (row['slug'] + '/' if row['slug'] else '') + ('?' + row['query'] if row['query'] else '')
            key = hashlib.sha256(url.encode()).hexdigest()[:24]
            if (CACHE / (key + '.json')).exists():
                record = json.loads((CACHE / (key + '.json')).read_text(encoding='utf8'))
                result[b][page] = {'base': record, 'locales': {}}
    return result


def select_text(doc, expression):
    found = doc.xpath(expression)
    return norm(' '.join(e.text_content() if hasattr(e, 'text_content') else str(e) for e in found))


MANIFEST = None


def manual_rules(brand, page, doc, locale=None, record=None):
    result, missing = [], []
    for row in custom.bindings(brand, page):
        source_doc = doc
        provenance = record
        if row.get('sourcePage'):
            item = MANIFEST[brand][row['sourcePage']]
            source = item['locales'].get(locale, item['base'])
            if not source.get('file'):
                missing.append(row)
                continue
            source_doc = html.fromstring((CACHE / source['file']).read_bytes())
            provenance = source
        text = select_text(source_doc, row['source'])
        if not text:
            reference_item = MANIFEST[brand][row.get('sourcePage', page)]
            reference = reference_item['base']
            if reference.get('file'):
                reference_doc = html.fromstring((CACHE / reference['file']).read_bytes())
                anchors = reference_doc.xpath(row['source'])
                equivalents = []
                for anchor in anchors:
                    if not hasattr(anchor, 'iterancestors'):
                        continue
                    parent = next((a for a in [anchor, *anchor.iterancestors()] if a.get('block-name')), None)
                    if parent is None:
                        continue
                    relative = anchor.getroottree().getpath(anchor)[len(parent.getroottree().getpath(parent)):]
                    candidates = source_doc.xpath('//*[@block-name="' + parent.get('block-name') + '"]' + relative)
                    if candidates and candidates[0].tag == anchor.tag:
                        equivalents.append(norm(candidates[0].text_content()))
                text = norm(' '.join(equivalents))
        if text:
            result.append({k: v for k, v in {**row, 'text': text, 'sourceUrl': provenance.get('finalUrl') if provenance else None, 'sourceSha256': provenance.get('sha256') if provenance else None}.items() if k not in ('source', 'sourcePage')})
        else:
            missing.append(row)
    return result, missing


def manual_edits(doc, local, rules):
    changes = {}
    for rule in rules:
        # Only the first tab is initially present in the static template.
        if rule.get('when') and not doc.cssselect(rule['when']):
            continue
        for element in doc.cssselect(rule['target']):
            ids = [i for i, row in enumerate(local) if row['owner'] is element or element in row['owner'].iterancestors()]
            if not ids:
                continue
            if rule.get('format') == 'price' and element.cssselect('.workspace-price'):
                number = re.search(r'\d[\d,.]*', rule['text'])
                if number:
                    price = element.cssselect('.workspace-price')[0]
                    numeric = next((i for i in ids if local[i]['owner'] is price or price in local[i]['owner'].iterancestors()), None)
                    if numeric is not None and numeric not in (ids[0], ids[-1]):
                        changes.update({i: '' for i in ids})
                        changes[ids[0]] = rule['text'][:number.start()]
                        changes[numeric] = number.group()
                        changes[ids[-1]] = rule['text'][number.end():]
                        continue
            # Keep inline emphasis and line-break elements. Distribute the exact
            # official text over existing text nodes, without changing tags.
            text = rule['text']
            pieces = re.findall(r'\S+\s*', text) if ' ' in text else list(text)
            lengths = [max(1, len(re.findall(r'\S+', local[i]['text']))) for i in ids]
            at = 0
            total = sum(lengths)
            for position, (i, weight) in enumerate(zip(ids, lengths)):
                stop = len(pieces) if position == len(ids) - 1 else at + round(len(pieces) * weight / total)
                changes[i] = ''.join(pieces[at:stop])
                at = stop
    return changes


def escaped(value):
    return entities.escape(value, quote=False)


META_KEYS = {'description', 'og:title', 'og:description', 'og:locale', 'og:site_name', 'twitter:title', 'twitter:description'}
TEXT_ATTRIBUTES = ('placeholder', 'title', 'aria-label', 'alt')


def attribute_records(localdoc, sourcedoc, stream):
    result = []
    for element in localdoc.xpath('//*[@placeholder or @title or @aria-label or @alt]'):
        identity_key = 'id' if element.get('id') else 'name' if element.get('name') else None
        if not identity_key:
            continue
        identity = element.get(identity_key)
        candidates = sourcedoc.xpath('//*[@' + identity_key + '=$identity]', identity=identity)
        candidates = [node for node in candidates if node.tag == element.tag and node.get('type', '') == element.get('type', '')]
        if len(candidates) != 1:
            continue
        other = candidates[0]
        for name in TEXT_ATTRIBUTES:
            value = other.get(name)
            if name not in element.attrib or not value:
                continue
            for i, token in enumerate(stream):
                if not re.match(r'<' + re.escape(element.tag) + r'\b', token, re.I):
                    continue
                match = re.search(r'\b' + identity_key + r'=(["\x27])(.*?)\1', token, re.S)
                if match and entities.unescape(match[2]) == identity:
                    result.append({'token': i, 'key': identity_key, 'identity': identity, 'tag': element.tag, 'attribute': name, 'value': value})
    return result


def replace_attributes(source, records):
    stream = tokens(source)
    for row in records:
        name = row['attribute']
        stream[row['token']] = re.sub(r'\b' + re.escape(name) + r'=(["\x27]).*?\1', lambda _: name + '="' + entities.escape(row['value'], quote=True) + '"', stream[row['token']], flags=re.S)
    return ''.join(stream)


def structured_data(doc):
    result = []
    for script in doc.xpath('//script[@type="application/ld+json"]'):
        try:
            result.append(json.loads(script.text or '{}'))
        except ValueError:
            continue
    return result


def replace_structured_data(source, values):
    stream = tokens(source)
    at = 0
    for i, token in enumerate(stream):
        if not re.match(r'<script\b', token, re.I) or not re.search(r'\btype=["\x27]application/ld\+json["\x27]', token, re.I):
            continue
        value = values[at] if at < len(values) else {}
        at += 1
        data = json.dumps(value, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c').replace('>', '\\u003e')
        data = data.replace('prelive.ceosuite.com', 'www.ceosuite.com')
        stream[i] = token[:token.index('>') + 1] + data + token[token.lower().rfind('</script'):]
    return ''.join(stream)


def metadata(doc):
    result = {key: '' for key in META_KEYS}
    for element in doc.xpath('//head/meta[@name or @property]'):
        key = element.get('name') or element.get('property')
        if key in META_KEYS:
            result[key] = element.get('content', '')
    return result


def replace_meta(source, values):
    def replace(match):
        tag = match.group()
        name = re.search(r'\b(?:name|property)=["\x27]([^"\x27]+)["\x27]', tag)
        if not name or name[1] not in values:
            return tag
        return re.sub(r'\bcontent=(["\x27]).*?\1', lambda _: 'content="' + entities.escape(values[name[1]], quote=True) + '"', tag, flags=re.S)
    return re.sub(r'<meta\b[^>]*>', replace, source, flags=re.I)


def apply_edits(source, edits):
    stream = tokens(source)
    for index, value in edits:
        stream[index] = value
    return ''.join(stream)


def write_exact(path, text):
    for attempt in range(4):
        try:
            with path.open('w', encoding='utf8', newline='') as output:
                output.write(text)
            return
        except OSError:
            if attempt == 3:
                raise
            time.sleep(0.1 * (attempt + 1))


def restore_decorations(source, backup):
    """Restore decorative leaf glyphs, including an accidentally emptied span."""
    if not backup.exists():
        return source
    symbol = re.compile(r'^[\s↓↑←→↗↘↙↖✳×☰−–—+•·/0-9]+$')
    def leaves(stream):
        counts = defaultdict(int)
        for i, tag in enumerate(stream):
            if not re.search(r"\baria-hidden=[\"']true[\"']", tag) or not re.match(r'<(?:span|b|i)\b', tag):
                continue
            name = re.match(r'<([a-z]+)', tag).group(1)
            closing = '</' + name + '>'
            key = norm(tag)
            counts[key] += 1
            if i + 1 < len(stream) and stream[i + 1].lower() == closing:
                yield (key, counts[key]), i + 1, '', True
            elif i + 2 < len(stream) and stream[i + 2].lower() == closing and not stream[i + 1].startswith('<'):
                yield (key, counts[key]), i + 1, entities.unescape(stream[i + 1]), False
    original = {key: text for key, _, text, _ in leaves(tokens(backup.read_text(encoding='utf8'))) if norm(text) and symbol.fullmatch(text)}
    stream = tokens(source)
    for key, index, text, empty in leaves(stream):
        old = original.get(key)
        if old is not None and norm(old) != norm(text):
            stream[index] = escaped(old) + (stream[index] if empty else '')
    return ''.join(stream)


def compile_page(brand, page, source, item, write_base=False):
    disk_source = source
    record = item['base']
    history = CACHE / 'templates' / brand / page
    if write_base:
        source = restore_decorations(source, history)
    localdoc, local = slots(source)
    officialdoc, official = slots((CACHE / record['file']).read_text(encoding='utf8'), locate=False)
    binding = align(local, official)
    base_rules, missing_rules = manual_rules(brand, page, officialdoc, 'en-sg' if brand == 'ceosuite' else 'en-hk', record)
    base_changes = {i: official[j]['text'] for i, j in binding.items()}
    base_changes.update(manual_edits(localdoc, local, base_rules))
    local_corrections = {i for i, row in enumerate(local) if brand == 'ceosuite' and page == 'privacy-policy.html' and row['text'] in PRIVACY_CORRECTIONS}
    for i in local_corrections:
        base_changes.pop(i, None)
    base_locale = 'en-sg' if brand == 'ceosuite' else 'en-hk'
    legal_page = page in ('privacy-policy.html', 'terms-of-use.html')
    def legal_placeholder(text):
        return legal_page and re.search(r'\bABC\b|abc\.com|Month date, year|\+852\s+x{4}\s+x{4}', text, re.I)
    base_changes = {i: text for i, text in base_changes.items() if not legal_placeholder(text)}
    protected = brand == 'workwise' and legal_page
    if protected:
        base_changes = {}
    def patches(changes):
        result = []
        for i, text in changes.items():
            row = local[i]
            if 'token' not in row:
                continue
            raw = tokens_cache[row['token']]
            if norm(entities.unescape(raw)) != norm(text):
                prefix = re.match(r'^\s*', raw).group()
                suffix = re.search(r'\s*$', raw).group()
                result.append([row['token'], prefix + escaped(text) + suffix])
        return sorted(result)
    tokens_cache = tokens(source)
    if write_base:
        backup = CACHE / 'templates' / brand / page
        backup.parent.mkdir(parents=True, exist_ok=True)
        if not backup.exists():
            write_exact(backup, source)
        changed = apply_edits(source, patches(base_changes))
        changed = replace_attributes(changed, attribute_records(localdoc, officialdoc, tokens_cache))
        counter_values = iter(officialdoc.xpath('//*[@data-number]/@data-number'))
        def counter(match):
            value = next(counter_values, None)
            return match.group() if value is None else 'data-number="' + entities.escape(value, quote=True) + '"'
        changed = re.sub(r'\bdata-number=["\x27][^"\x27]*["\x27]', counter, changed)
        title = norm(officialdoc.xpath('string(//title)'))
        if title:
            changed = re.sub(r'<title>[\s\S]*?</title>', lambda _: '<title>' + escaped(title) + '</title>', changed, count=1, flags=re.I)
        changed = replace_meta(changed, metadata(officialdoc))
        changed = replace_structured_data(changed, structured_data(officialdoc))
        if changed != disk_source:
            write_exact(ROOT / brand / page, changed)
        return None
    variants = {}
    previous, previous_binding = [], {}
    if history.exists():
        _, previous = slots(history.read_text(encoding='utf8'), locate=False)
        previous_binding = align(previous, official)
    records = {base_locale: record, **item.get('locales', {})}
    for locale, row in records.items():
        if row.get('status') != 200 or not row.get('file'):
            continue
        # A homepage advertised as a translation of an article is not a source.
        final = urlsplit(row.get('finalUrl', '')).path.rstrip('/').split('/')
        base_final = urlsplit(record.get('finalUrl', '')).path.rstrip('/').split('/')
        if row.get('finalUrl', '').split('?', 1)[0].rstrip('/') != row['url'].split('?', 1)[0].rstrip('/') and final[-1] != base_final[-1]:
            continue
        translated_doc, translated = slots((CACHE / row['file']).read_text(encoding='utf8'), locate=False)
        translation = align(official, translated)
        # Exact structural paths are reliable across the original WP templates.
        keys = {tuple(r['key']): j for j, r in enumerate(translated)}
        for i, r in enumerate(official):
            j = keys.get(tuple(r['key']))
            if j is not None and translated[j]['tag'] == r['tag']:
                translation.setdefault(i, j)
        changes = {i: translated[translation[j]]['text'] for i, j in binding.items() if j in translation}
        rules, misses = manual_rules(brand, page, translated_doc, locale, row)
        changes.update(manual_edits(localdoc, local, rules))
        for i in local_corrections:
            changes.pop(i, None)
        changes = {i: text for i, text in changes.items() if not legal_placeholder(text)}
        if protected:
            changes, rules = {}, []
        messages = {}
        vocabulary = {}
        if not protected:
            for i, j in translation.items():
                if official[i]['text'] != translated[j]['text'] and len(official[i]['text']) > 1:
                    messages[official[i]['text']] = translated[j]['text']
                    vocabulary[official[i]['text']] = translated[j]['text']
            for i, j in previous_binding.items():
                if j in translation:
                    value = translated[translation[j]]['text']
                    if previous[i]['text'] != value and len(previous[i]['text']) > 1:
                        messages[previous[i]['text']] = value
        for i, value in changes.items():
            if local[i]['text'] != value and len(local[i]['text']) > 1:
                messages[local[i]['text']] = value
        for text, expression in custom.interface_sources(brand).items():
            value = select_text(translated_doc, expression)
            if value and value != text:
                messages[text] = value
        messages = {text: value for text, value in messages.items() if not re.fullmatch(r'[\d\s,./%+-]+', text) and not legal_placeholder(value)}
        vocabulary = {text: value for text, value in vocabulary.items() if not legal_placeholder(value)}
        # Shared vocabulary must come only from corresponding official editions.
        # Theme-specific replacements are page-scoped, never global aliases.
        if locale.startswith('en-'):
            vocabulary = {}
        else:
            scripts = {'th': r'[\u0e00-\u0e7f]', 'ko': r'[\uac00-\ud7af]', 'ja': r'[\u3040-\u30ff]'}
            money = r'\b(?:SGD|HKD|MYR|KRW|IDR|PHP|THB|VND|CNY|RMB|JPY|USD)\s*[\d,.]+|[$€£¥₩₹]\s*\d'
            vocabulary = {text: value for text, value in vocabulary.items() if not re.search(r'https?://|@', text + value) and not re.fullmatch(r'[\d\s,./%()+-]+', text) and not (len(text) < 120 and re.search(money, text)) and not any(not locale.startswith(language + '-') and re.search(pattern, value) for language, pattern in scripts.items())}
        meta = {
            'title': norm(translated_doc.xpath('string(//title)')),
            'description': norm(translated_doc.xpath('string(//meta[@name="description"]/@content)')),
            'counters': translated_doc.xpath('//*[@data-number]/@data-number'),
            'meta': metadata(translated_doc),
            'structuredData': structured_data(translated_doc),
            'attributes': attribute_records(localdoc, translated_doc, tokens_cache),
        }
        locale_parts = urlsplit(row['finalUrl']).path.strip('/').split('/')
        resolved_locale = locale_parts[1] if brand == 'workwise' and len(locale_parts) > 1 else locale_parts[0]
        source_slug = unquote('/'.join(locale_parts[2:] if brand == 'workwise' else locale_parts[1:]))
        if re.search(r'[\x00-\x20<>"\x27\\]', source_slug) or any(part in ('.', '..') for part in source_slug.split('/')):
            raise ValueError('Unsafe official route slug: ' + row['finalUrl'])
        variants[locale] = {'url': row['finalUrl'], 'resolvedLocale': resolved_locale, 'sourceSlug': source_slug, 'sha256': row['sha256'], 'capturedAt': row.get('capturedAt'), 'patches': patches(changes), 'messages': messages, 'vocabulary': vocabulary, 'rules': rules, **meta}
    missing = [row['text'] for i, row in enumerate(local) if i not in binding and row['key'][0].startswith('main:')]
    unplaced = [row['text'] for i, row in enumerate(official) if i not in binding.values() and row['key'][0].startswith('main:')]
    return {'schema': 1, 'brand': brand, 'page': page, 'sourceSha256': template_hash(source), 'defaultLocale': base_locale, 'localCopyExceptions': sorted(local[i]['text'] for i in local_corrections), 'variants': variants}, {'bound': len(binding), 'total': len(local), 'unmatchedLocal': missing, 'unplacedOfficial': unplaced, 'missingRules': missing_rules}


def main():
    global MANIFEST
    parser = argparse.ArgumentParser()
    parser.add_argument('--write-base', action='store_true')
    parser.add_argument('--compile', action='store_true')
    parser.add_argument('--page', action='append', default=[])
    args = parser.parse_args()
    report = {}
    index = json.loads((DATA / 'index.json').read_text(encoding='utf8')) if args.page and (DATA / 'index.json').exists() else {}
    MANIFEST = manifests()
    # This local comparison view combines the official service/FAQ copy rather
    # than claiming an official /compare-plans/ page exists.
    MANIFEST['ceosuite']['compare-plans.html'] = MANIFEST['ceosuite']['office-services.html']
    for brand, pages in MANIFEST.items():
        report[brand] = {}
        def job(entry):
            page, item = entry
            record = item['base']
            file = ROOT / brand / page
            if not file.exists() or record.get('status') != 200 or not record.get('file'):
                return page, None
            with file.open(encoding='utf8', newline='') as input_file:
                source = input_file.read()
            result = compile_page(brand, page, source, item, args.write_base)
            return page, result
        with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
          for page, result in pool.map(job, [(p, item) for p, item in pages.items() if not args.page or brand + '/' + p in args.page]):
            if args.write_base:
                continue
            if result is None:
                continue
            pack, review = result
            report[brand][page] = review
            if args.compile:
                target = DATA / brand / page.replace('.html', '.json')
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_text(json.dumps(pack, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf8')
                index[brand + '/' + page] = {'file': str(target.relative_to(ROOT)).replace('\\', '/'), 'locales': list(pack['variants']), 'sourceSha256': pack['sourceSha256']}
            if len(report[brand]) % 10 == 0:
                print(brand, len(report[brand]), 'pages compiled', flush=True)
    if args.compile:
        DATA.mkdir(parents=True, exist_ok=True)
        (DATA / 'index.json').write_text(json.dumps(index, ensure_ascii=False, indent=2) + '\n', encoding='utf8')
        votes = defaultdict(lambda: defaultdict(set))
        routes_file = ROOT / 'shared/data/localization/routes.json'
        routes = json.loads(routes_file.read_text(encoding='utf8'))
        for key, row in index.items():
            pack = json.loads((ROOT / row['file']).read_text(encoding='utf8'))
            route = routes[pack['brand']][pack['page']]
            route['localeSlugs'] = {} if pack['page'] == 'compare-plans.html' else {locale: variant['sourceSlug'] for locale, variant in pack['variants'].items() if locale == variant['resolvedLocale']}
            if pack['page'].startswith(('blog/', 'news/')):
                route['sourceIdentities'] = {locale: variant['url'] for locale, variant in pack['variants'].items()}
            for locale, variant in pack['variants'].items():
                for text, target in variant.get('vocabulary', {}).items():
                    votes[(pack['brand'], locale)][text].add(target)
        for (brand, locale), messages in votes.items():
            payload = {text: next(iter(values)) for text, values in messages.items() if len(values) == 1}
            (DATA / brand / ('runtime-' + locale + '.json')).write_text(json.dumps(payload, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf8')
        aliases = {
            'ceosuite': {'home.html':'index.html', 'career.html':'careers.html', 'location.html':'locations.html'},
            'workwise': {'workplace-solution-landing-page.html':'index.html', 'space/flexible-space-on-your-terms.html':'coworking.html', 'space/for-teams-who-need-focus-and-privacy.html':'private-offices.html', 'space.html':'spaces.html', 'blog.html':'blogs.html', 'location.html':'locations.html'},
        }
        for brand, entries in aliases.items():
            for alias, canonical in entries.items():
                routes[brand][alias]['contentAlias'] = canonical
        # An official native slug can be reused by old duplicate CMS pages.
        # Reserve each existing page's public path before adding native aliases,
        # so a duplicate cannot overwrite another retained component's output.
        for brand, pages in routes.items():
            owners = {row['slug']: row.get('contentAlias', page) for page, row in pages.items() if not row['query']}
            occupied = defaultdict(lambda: dict(owners))
            for page, row in pages.items():
                if row['query'] or row.get('contentAlias'):
                    continue
                for locale, slug in list(row.get('localeSlugs', {}).items()):
                    owner = occupied[locale].get(slug)
                    if owner is not None and owner != page:
                        del row['localeSlugs'][locale]
                    else:
                        occupied[locale][slug] = page
        routes_file.write_text(json.dumps(routes, ensure_ascii=False, indent=2) + '\n', encoding='utf8')
    (CACHE / 'binding-analysis.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf8')
    print(json.dumps({b: {'pages': len(rows), 'unmatchedMain': sum(len(r['unmatchedLocal']) for r in rows.values()), 'unplacedMain': sum(len(r['unplacedOfficial']) for r in rows.values())} for b, rows in report.items()}, indent=2))


if __name__ == '__main__':
    main()
