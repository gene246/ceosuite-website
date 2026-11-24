"""Render each imported route against the recovery archive at two viewport sizes.

Run npm run dev, then python scripts/compare-design.py (requires lxml and
Playwright with Chromium). Pass reference or rebuild to refresh one side.
Pass live to test all public pages on VS Code Live Server (port 5500).
"""
import asyncio
import json
import re
import runpy
import sys
from pathlib import Path
from functools import lru_cache
from urllib.parse import unquote, urlsplit, urljoin

from playwright.async_api import async_playwright
from lxml import html

ROOT = Path(__file__).resolve().parents[1]
REPORT = ROOT / "docs/reports/rebuild"
BASE = "http://127.0.0.1:8080/"
MEASURE = """() => {
  const main = document.querySelector('main');
  const visible = el => el.getBoundingClientRect().height > 0 && getComputedStyle(el).visibility !== 'hidden';
  const sections = [...(main?.children || [])].filter(visible).map(el => ({
    block: el.getAttribute('block-name') || el.classList[0] || el.tagName,
    height: Math.round(el.getBoundingClientRect().height)
  }));
  return {title: document.title, layoutWidth: document.documentElement.clientWidth,
    overflow: Math.max(0, document.documentElement.scrollWidth-document.documentElement.clientWidth),
    sections, links: document.querySelectorAll('a[href]').length,
    headings: [...(main?.querySelectorAll('h1,h2,h3') || [])].filter(visible)
      .map(el=>el.innerText.trim().replace(/\\s+/g,' ')).filter(Boolean)};
}"""


async def audit(side):
    base = "http://127.0.0.1:5500/" if side == "live" else BASE
    widths = (320,390,768,1024,1440) if side == "live" else (390,1440)
    if side == "live":
        pairs = [(None,p.relative_to(ROOT).as_posix()) for brand in ("ceosuite","workwise")
                 for p in (ROOT/brand).rglob("*.html") if "partials" not in p.parts]
    else:
        importer = runpy.run_path(str(ROOT / "scripts/import-design.py"))
        pairs = [(src, dst) for src, dst in importer["mapping"].items() if importer["entries"][src]["kind"] == "page"]
    queue = asyncio.Queue()
    for src, dst in pairs:
        for width in widths:
            queue.put_nowait((src, dst, width))
    results = []
    async with async_playwright() as pw:
        browser = await pw.chromium.launch(args=["--no-proxy-server", "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1"])
        context = await browser.new_context(reduced_motion="reduce")
        await context.route(re.compile(r"^https://"), lambda route: route.abort())
        async def worker():
            page = await context.new_page()
            issues = set()
            page.on("response", lambda resp: issues.add(f"{resp.status} {urlsplit(resp.url).path}")
                    if resp.url.startswith(base) and resp.status >= 400 else None)
            page.on("pageerror", lambda err: issues.add(str(err)[:180]))
            while not queue.empty():
                src, dst, width = queue.get_nowait()
                await page.set_viewport_size({"width": width, "height": 844 if width == 390 else 900})
                issues.clear()
                row = {"page": dst, "width": width}
                try:
                    url = base + ("mirror/"+src if side == "reference" else dst)
                    response = await page.goto(url, wait_until="load", timeout=25000)
                    if response is None:
                        response = await page.reload(wait_until="load",timeout=25000)
                    await page.evaluate("document.fonts.ready")
                    row["status"] = response.status
                    row.update(await page.evaluate(MEASURE))
                    if side == "live":
                        is_ceo = dst.startswith("ceosuite/")
                        selector = "header a" if is_ceo else "footer a"
                        target = "/ceosuite/our-brands.html" if is_ceo else "/ceosuite/"
                        if not await page.locator(selector).evaluate_all(
                            "(links,path) => links.some(a => a.origin === location.origin && a.pathname === path)", target):
                            issues.add("Missing local brand navigation")
                    row["issues"] = sorted(issues)
                except Exception as exc:
                    row["error"] = str(exc)[:250]
                results.append(row)
            await page.close()
        await asyncio.gather(*(worker() for _ in range(6)))
        await browser.close()
    results.sort(key=lambda r: (r["page"], r["width"]))
    REPORT.mkdir(parents=True, exist_ok=True)
    (REPORT / f"desktop-mobile-{side}.json").write_text(json.dumps(results, ensure_ascii=False, indent=1), encoding="utf8")
    print(side, len(results), "renders,", sum("error" in r for r in results), "navigation errors")
    if side == "live" and any(r.get("status") != 200 or r.get("overflow",0)>1 or r.get("issues") or not r.get("sections") for r in results):
        raise SystemExit("Review the failing Live Server routes in docs/reports/rebuild/desktop-mobile-live.json")
    if side == "rebuild":
        broken = check_links(importer, pairs)
        source_report = REPORT / "desktop-mobile-reference.json"
        if source_report.exists():
            reference = {(r["page"], r["width"]):r for r in json.loads(source_report.read_text(encoding="utf8"))}
            comparison = []
            for r in results:
                origin = reference[(r["page"],r["width"])]
                comparison.append({"page":r["page"], "viewport":r["width"], "source":origin.get("status"),
                    "rebuild":r.get("status"), "overflowBefore":origin.get("overflow"), "overflowAfter":r.get("overflow"),
                    "sourceBlocks":[s["block"] for s in origin.get("sections",[])],
                    "rebuildBlocks":[s["block"] for s in r.get("sections",[])],
                    "sourceHeadingsChanged":sorted(set(origin.get("headings",[]))-set(r.get("headings",[])))})
            (REPORT / "layout-comparison.json").write_text(json.dumps(comparison, indent=1, ensure_ascii=False),encoding="utf8")
        if broken or any(r.get("status") != 200 or r.get("overflow",0)>1 or r.get("issues") or not r.get("sections") for r in results):
            raise SystemExit("Review the failed rebuilt page checks in docs/reports/rebuild")


def check_links(importer, pairs):
    """Compare unique source destinations and check every local anchor occurrence."""
    @lru_cache(None)
    def doc(path):
        return html.parse(str(path))

    @lru_cache(None)
    def ids(path):
        return set(doc(path).xpath('//@id|//a/@name'))

    @lru_cache(None)
    def target(path):
        file = ROOT / unquote(path).lstrip("/")
        return file / "index.html" if file.is_dir() else file

    @lru_cache(None)
    def exists(file):
        return file.is_file()

    rows = []
    for source, dest in sorted(pairs, key=lambda pair: pair[1]):
        root_url = BASE + dest
        current = doc(ROOT / dest).xpath('//a/@href')
        actual = {urljoin(root_url, href) for href in current}
        original = doc(ROOT / "mirror" / source).xpath('//a/@href')
        expected = {urljoin(root_url, importer["link"](href, source, dest)) for href in original if href and href != "#"}
        broken = set()
        checked = 0
        for href in current:
            url = urljoin(root_url, href)
            if not url.startswith(BASE) or href in ("", "#"):
                continue
            u = urlsplit(url)
            file = target(u.path)
            checked += 1
            if not exists(file) or (file.suffix == ".html" and u.fragment and unquote(u.fragment) not in ids(file)):
                broken.add(href)
        rows.append({"page":dest, "checkedLocalLinks":checked, "broken":sorted(broken),
                     "sourceDestinationsReplaced": sorted(v.removeprefix(BASE) for v in expected-actual)})
    (REPORT / "link-comparison.json").write_text(json.dumps(rows, indent=1, ensure_ascii=False), encoding="utf8")
    broken = sum(len(r["broken"]) for r in rows)
    print(sum(r["checkedLocalLinks"] for r in rows), "local links,", broken, "broken destinations")
    return broken


if __name__ == "__main__":
    sides = sys.argv[1:] or ["reference", "rebuild"]
    for side in sides:
        if side not in ("reference", "rebuild", "live"):
            raise SystemExit("Expected reference, rebuild or live")
        asyncio.run(audit(side))
