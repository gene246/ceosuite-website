"""Read-only verification of the retained UI/security against the pre-sync source."""
import hashlib
import importlib.util
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('content_sync', ROOT / 'scripts/sync-official-content.py')
sync = importlib.util.module_from_spec(spec)
spec.loader.exec_module(sync)


def structure(source):
    tags = []
    for token in sync.tokens(source):
        if not token.startswith('<'):
            continue
        if re.match(r'<meta\b', token, re.I):
            key = re.search(r'\b(?:name|property)=["\x27]([^"\x27]+)["\x27]', token)
            if key and key[1] in sync.META_KEYS:
                token = '<meta synchronized="' + key[1] + '">'
        if re.match(r'<script\b', token, re.I) and re.search(r'type=["\x27]application/ld\+json["\x27]', token, re.I):
            token = token[:token.index('>') + 1] + '[official structured metadata]' + token[token.lower().rfind('</script'):]
        token = re.sub(r'\bdata-number=(["\x27]).*?\1', 'data-number="[official counter]"', token)
        token = re.sub(r'\b(placeholder|title|alt|aria-label)=(["\x27]).*?\2', lambda match: match[1] + '="[official presentation text]"', token, flags=re.S)
        tags.append(' '.join(token.split()))
    return hashlib.sha256('\n'.join(tags).encode()).hexdigest()


def main():
    structural = []
    for backup in (sync.CACHE / 'templates').rglob('*.html'):
        relative = backup.relative_to(sync.CACHE / 'templates')
        current = ROOT / relative
        if not current.exists():
            continue
        structural.append({'page': relative.as_posix(), 'sameMarkup': structure(backup.read_text(encoding='utf8')) == structure(current.read_text(encoding='utf8'))})
    old = json.loads((ROOT / 'docs/scans/v1-patch/evidence/scope-and-source-snapshot.json').read_text(encoding='utf8'))
    critical = {
        'shared/js/workspace-entry.js', 'workwise/js/entry.js',
        'shared/js/content-safety.js', 'shared/js/enquiry-flow.js',
        'shared/js/chat-preview.js', 'shared/js/legacy-events.js',
        'scripts/security-policy.mjs', 'scripts/preview-policy.mjs',
        'scripts/check-dependencies.mjs', 'render.yaml', '.nvmrc', '.node-version',
    }
    preserved = []
    for item in old['sourceFiles']:
        name = item['path']
        if name.endswith('.css') or name in critical or name.startswith('shared/site-assets/'):
            file = ROOT / name
            if file.exists():
                preserved.append({'path': name, 'sameBytes': hashlib.sha256(file.read_bytes()).hexdigest() == item['sha256']})
    index = json.loads((sync.DATA / 'index.json').read_text(encoding='utf8'))
    packs = [json.loads((ROOT / row['file']).read_text(encoding='utf8')) for row in index.values()]
    result = {
        'snapshot': sync.SNAPSHOT,
        'canonicalPages': len(index),
        'pageLocaleVariants': sum(len(pack['variants']) for pack in packs),
        'uiMarkup': structural,
        'cssVendorAndSecurityPreservation': preserved,
        'exceptions': ['Official metadata and counter values are synchronized.', 'Work Wise legal branding/contact cleanup and local enquiry/privacy safety notices are retained.', 'Comparison controls and other UI-only labels have no literal official counterpart.', 'Missing official translations use published editions; no translations are invented.'],
    }
    output = sync.CACHE / 'ui-security-verification.json'
    output.write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n', encoding='utf8')
    failed = [row for row in structural if not row['sameMarkup']] + [row for row in preserved if not row['sameBytes']]
    print(json.dumps({'canonicalPages': result['canonicalPages'], 'pageLocaleVariants': result['pageLocaleVariants'], 'markupChecks': len(structural), 'cssVendorSecurityChecks': len(preserved), 'failures': failed}, indent=2))
    if failed:
        raise SystemExit(1)


if __name__ == '__main__':
    main()
