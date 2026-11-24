"""Check local files and page fragments through Live Server from the project root."""
import json
import re
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.parse import quote, unquote, urljoin, urlsplit
from urllib.request import Request, urlopen

from lxml import html

ROOT = Path(__file__).resolve().parents[1]
BASE = "http://127.0.0.1:5500/"
CSS_URL = re.compile(r"""url\(\s*(['"]?)([^()'"\s]+)\1\s*\)""", re.I)
SINGLE = {"href", "src", "poster", "data-src", "data-lazy-src", "data-product-image", "data-product-permalink", "data-thumb"}
SETS = {"srcset", "imagesrcset", "data-lazy-srcset", "data-srcset"}


def references(doc):
    for element in doc.iter():
        for name, value in element.attrib.items():
            if name in SINGLE:
                yield name, value
            elif name in SETS and not value.startswith("data:"):
                for entry in value.split(","):
                    if entry.strip():
                        yield name, entry.strip().split()[0]
            elif name == "style":
                yield from (("css", m[2]) for m in CSS_URL.finditer(value))
        if element.tag == "style" and element.text:
            yield from (("css", m[2]) for m in CSS_URL.finditer(element.text))


def head(path):
    try:
        with urlopen(Request(urljoin(BASE, path), method="HEAD"), timeout=12) as response:
            if response.status != 200 or not response.geturl().startswith(BASE):
                return [path, response.status]
            if Path(unquote(path)).suffix not in ("", ".html") and response.headers.get_content_type() == "text/html":
                return [path, "Asset returned HTML"]
    except OSError as exc:
        return [path, str(exc)]


def main():
    pages = [ROOT/"index.html"] + [p for b in ("ceosuite","workwise") for p in (ROOT/b).rglob("*.html") if "partials" not in p.parts]
    urls, fragments, ids = set(), set(), {}
    total = 0

    def record(file, name, value):
        nonlocal total
        if not value or value.startswith(("data:", "javascript:", "tel:", "mailto:", "blob:")):
            return
        u = urlsplit(urljoin(BASE+file, value))
        if u.netloc != urlsplit(BASE).netloc:
            return
        path = quote(unquote(u.path), safe="/!$&'()*+,;=:@~-._")
        urls.add(path)
        total += 1
        if name == "href" and u.fragment:
            dest = unquote(path).lstrip("/")
            if not dest or dest.endswith("/"):
                dest += "index.html"
            fragments.add((file, dest, unquote(u.fragment)))

    for page in pages:
        file = page.relative_to(ROOT).as_posix()
        doc = html.parse(str(page))
        ids[file] = set(doc.xpath('//@id|//a/@name'))
        for name, value in references(doc):
            record(file, name, value)
    for folder in ("shared", "ceosuite/css", "workwise/css"):
        for sheet in (ROOT/folder).rglob("*.css"):
            for m in CSS_URL.finditer(sheet.read_text(encoding="utf8")):
                record(sheet.relative_to(ROOT).as_posix(), "css", m[2])
    broken = sorted((src, dest+"#"+fragment) for src,dest,fragment in fragments if dest in ids and fragment not in ids[dest])
    with ThreadPoolExecutor(max_workers=8) as pool:
        failures = sorted(filter(None,pool.map(head,urls)))
    report = dict(server=BASE,pages=len(pages),references=total,uniqueLocalPaths=len(urls),missingFragments=broken,httpFailures=failures)
    output = ROOT/"docs/reports/rebuild/live-server-links.json"
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n",encoding="utf8")
    print(f"{total} local references; {len(urls)} HTTP paths; {len(broken)} broken fragments; {len(failures)} HTTP failures")
    return bool(broken or failures)


if __name__ == "__main__":
    raise SystemExit(main())
