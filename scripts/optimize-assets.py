"""Offline asset preparation. See docs/asset-optimization.md; not required to build."""
import argparse
import hashlib
import html
import json
import re
import shutil
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FONT_DIR = ROOT / 'shared/site-assets/prelive.ceosuite.com/wp-content/themes/ceo-suite/fonts'
THEMES = [
    ROOT / 'shared/site-assets/prelive.ceosuite.com/wp-content/themes/ceo-suite/css/app.css',
    ROOT / 'shared/site-assets/prelive.ceosuite.com/workwise/wp-content/cache/background-css/2/prelive.ceosuite.com/workwise/wp-content/themes/ceo-suite-workwise/css/app.css',
]


def tracked():
    return [ROOT / p for p in subprocess.check_output(['git', 'ls-files', '-z'], cwd=ROOT).decode().split('\0') if p]


def backup(path, directory):
    target = directory / path.relative_to(ROOT)
    target.parent.mkdir(parents=True, exist_ok=True)
    if not target.exists():
        shutil.copy2(path, target)
    return target


def optimize_images(directory):
    from PIL import Image, ImageOps
    import numpy as np
    from skimage.metrics import structural_similarity

    files = tracked()
    assets = [p for p in files if p.parts[len(ROOT.parts)] in ('ceosuite', 'workwise', 'shared')
              and p.suffix.lower() in ('.jpg', '.jpeg', '.png') and p.exists()]
    names = {p.name for p in assets if p.stat().st_size > 1024 * 1024}
    # Convert all copies of each selected filename, including smaller variants,
    # so recovered CSS, srcset and runtime data references remain consistent.
    selected = [p for p in assets if p.name in names]
    if not selected:
        return []
    records = []
    cache = {}
    replacements = {}
    for path in selected:
        original = backup(path, directory)
        digest = hashlib.sha256(path.read_bytes()).hexdigest()
        target = path.with_suffix('.webp')
        if target.exists():
            raise RuntimeError(f'Refusing to overwrite {target}')
        if digest in cache:
            prior, details = cache[digest]
            shutil.copy2(prior, target)
        else:
            with Image.open(original) as source:
                frame = ImageOps.exif_transpose(source)
                old_size = frame.size
                frame.thumbnail((2560, 2560), Image.Resampling.LANCZOS)
                frame = frame.convert('RGBA' if 'A' in frame.getbands() or 'transparency' in source.info else 'RGB')
                # Score the final encoded pixels against the equally sized source.
                reference = np.asarray(frame.convert('RGB'))
                score = 0
                for quality in (88, 92, 95):
                    frame.save(target, 'WEBP', quality=quality, method=6, exact=True,
                               **({'icc_profile': source.info['icc_profile']} if source.info.get('icc_profile') else {}))
                    with Image.open(target) as result:
                        score = float(structural_similarity(reference, np.asarray(result.convert('RGB')),
                                                           channel_axis=2, data_range=255))
                        if frame.mode == 'RGBA':
                            assert np.array_equal(np.asarray(frame.getchannel('A')), np.asarray(result.convert('RGBA').getchannel('A')))
                    if score >= .965:
                        break
                if score < .965:
                    frame.save(target, 'WEBP', lossless=True, method=6, exact=True,
                               **({'icc_profile': source.info['icc_profile']} if source.info.get('icc_profile') else {}))
                    score, quality = 1.0, 'lossless'
                details = {'source_dimensions': old_size, 'dimensions': frame.size, 'quality': quality, 'ssim': score}
                cache[digest] = target, details
        if target.stat().st_size >= path.stat().st_size:
            raise RuntimeError(f'No saving: {path}')
        records.append({'source': path.relative_to(ROOT).as_posix(), 'output': target.relative_to(ROOT).as_posix(),
                        'source_sha256': digest, 'before': path.stat().st_size, 'after': target.stat().st_size, **details})
        replacements[path.name] = target.name
        print(f'image {path.name}: {path.stat().st_size} -> {target.stat().st_size}', flush=True)

    # Only source files, never generated locale output or recovery archives.
    pattern = re.compile(r'(?<![\w.-])(' + '|'.join(re.escape(n) for n in sorted(replacements, key=len, reverse=True)) + r')(?![\w.-])')
    for path in files:
        if path.suffix.lower() not in ('.html', '.css', '.js', '.mjs', '.json', '.py') or not path.exists():
            continue
        if path.parts[len(ROOT.parts)] not in ('ceosuite', 'workwise', 'shared', 'scripts'):
            continue
        source = path.read_text(encoding='utf-8')
        result = pattern.sub(lambda match: replacements[match[0]], source)
        if path.suffix == '.html' and re.search(r'<meta property="og:image" content="[^"]+\.webp"', result):
            result = re.sub(r'(<meta property="og:image:type" content=")[^"]+', r'\1image/webp', result)
        if result != source:
            path.write_text(result, encoding='utf-8')
    # Single known files only, after conversion and source references succeeded.
    for path in selected:
        path.unlink()
    return records


def unicode_ranges(points):
    runs = []
    for value in sorted(points):
        if runs and value == runs[-1][1] + 1:
            runs[-1][1] = value
        else:
            runs.append([value, value])
    return ','.join(f'U+{a:X}' if a == b else f'U+{a:X}-{b:X}' for a, b in runs)


def write_font_subset(job):
    from fontTools import subset
    from fontTools.ttLib import TTFont
    original, target, points = job
    # Reuse an uncompressed offline cache: decoding a full CJK WOFF2 for every
    # shard is expensive. The cache never ships with the website.
    cached = original.with_suffix('.ttf')
    font = TTFont(cached if cached.exists() else original)
    options = subset.Options()
    options.layout_features = ['*']
    options.notdef_glyph = True
    options.notdef_outline = True
    worker = subset.Subsetter(options=options)
    worker.populate(unicodes=points)
    worker.subset(font)
    font.flavor = 'woff2'
    font.save(target)


def subset_fonts(directory):
    from concurrent.futures import ProcessPoolExecutor
    from fontTools.ttLib import TTFont

    locales = {'TC': ('zh-hk',), 'SC': ('zh-cn', 'zh-sg', 'zh-hans'), 'JP': ('ja-jp',), 'KR': ('ko-kr',)}
    records = []
    for tag, languages in locales.items():
        source = FONT_DIR / f'NotoSans{tag}-VariableFont_wght.woff2'
        original = backup(source, directory)
        base = TTFont(original)
        cmap = base.getBestCmap()
        cached = original.with_suffix('.ttf')
        if not cached.exists():
            base.flavor = None
            temporary = cached.with_suffix('.ttf.tmp')
            base.save(temporary)
            temporary.replace(cached)
            base.flavor = 'woff2'
        # Include punctuation, Latin and translated content in the first request.
        # All remaining characters are retained in disjoint fallback shards.
        text = ''.join(p.read_text(encoding='utf-8') for p in (ROOT / 'shared/data/localization').glob('*.json')
                       if any(language in p.name for language in languages) or p.name == 'interface.json')
        text = html.unescape(text)
        common = set(cmap) & (set(range(256)) | {ord(c) for c in text})
        remaining = sorted(set(cmap) - common)
        groups = [sorted(common)] + [remaining[i:i+2048] for i in range(0, len(remaining), 2048)]
        rules, outputs = [], []
        covered = set()
        targets = [FONT_DIR / 'subsets' / f'noto-sans-{tag.lower()}-{index:02}.woff2' for index in range(len(groups))]
        targets[0].parent.mkdir(exist_ok=True)
        # Independent encoding jobs; only the parent writes shared stylesheets.
        with ProcessPoolExecutor(max_workers=4) as executor:
            jobs = [executor.submit(write_font_subset, (original, target, points)) for target, points in zip(targets, groups)]
            for index, job in enumerate(jobs):
                job.result()
                print(f'encoded {tag} {index + 1}/{len(jobs)}', flush=True)
        for index, (target, points) in enumerate(zip(targets, groups)):
            checked = TTFont(target)
            actual = set(checked.getBestCmap())
            assert actual == set(points), (tag, index, actual ^ set(points))
            assert not covered.intersection(actual)
            covered.update(actual)
            assert [(a.axisTag, a.minValue, a.maxValue) for a in checked['fvar'].axes] == [(a.axisTag, a.minValue, a.maxValue) for a in base['fvar'].axes]
            for cp, glyph in checked.getBestCmap().items():
                assert checked['hmtx'][glyph] == base['hmtx'][cmap[cp]], (tag, cp)
            outputs.append({'path': target.relative_to(ROOT).as_posix(), 'bytes': target.stat().st_size, 'characters': len(points)})
            # Keep the existing face's weight descriptor unchanged: browsers retain
            # the same weight selection and line wrapping as before this change.
            rules.append('@font-face {\n  font-family: "Noto Sans ' + tag + '";\n  font-display: swap;\n'
                         + '  src: url("{PREFIX}subsets/' + target.name + '") format("woff2");\n'
                         + '  unicode-range: ' + unicode_ranges(points) + ';\n}')
            print(f'font {tag} {index + 1}/{len(groups)}: {target.stat().st_size} bytes', flush=True)
        assert covered == set(cmap)
        for theme in THEMES:
            content = theme.read_text(encoding='utf-8')
            pattern = re.compile(r'@font-face\s*\{[^}]*font-family:\s*"Noto Sans ' + tag + r'";[^}]*\}')
            matches = list(pattern.finditer(content))
            assert len(matches) == 1, (theme, tag, len(matches))
            prefix = re.search(r'url\(["\']?([^\)"\']+)NotoSans', matches[0][0])[1]
            content = pattern.sub(lambda _: '\n'.join(rules).replace('{PREFIX}', prefix), content)
            theme.write_text(content, encoding='utf-8')
        records.append({'font': tag, 'before': source.stat().st_size, 'after': sum(o['bytes'] for o in outputs),
                        'original_characters': len(cmap), 'subsets': outputs})
        source.unlink()
    return records


def compress_video(directory):
    import imageio_ffmpeg
    source = next((ROOT / 'shared/site-assets/prelive.ceosuite.com/wp-content/uploads/2026/04').glob('time-lapse*.mp4'))
    original = backup(source, directory)
    target = source.with_name(source.stem + '.optimized.mp4')
    ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
    subprocess.run([ffmpeg, '-hide_banner', '-loglevel', 'warning', '-y', '-i', str(original),
                    '-map', '0:v:0', '-map', '0:a?', '-c:v', 'libx264', '-preset', 'slow', '-crf', '25',
                    '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', str(target)], check=True)
    assert target.stat().st_size < source.stat().st_size
    result = {'path': source.relative_to(ROOT).as_posix(), 'before': original.stat().st_size, 'after': target.stat().st_size}
    target.replace(source)
    return result


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('kind', choices=['images', 'fonts', 'video'])
    parser.add_argument('--backup', required=True, type=Path, help='Directory OUTSIDE the repository for original assets')
    parser.add_argument('--report', required=True, type=Path)
    args = parser.parse_args()
    if args.backup.resolve().is_relative_to(ROOT):
        parser.error('Original backups must stay outside the repository')
    result = {'images': optimize_images, 'fonts': subset_fonts, 'video': compress_video}[args.kind](args.backup.resolve())
    args.report.parent.mkdir(parents=True, exist_ok=True)
    args.report.write_text(json.dumps(result, indent=2), encoding='utf-8')
