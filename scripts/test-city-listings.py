"""Verify all CEO SUITE city listings on project-root Live Server."""
from pathlib import Path
import sys

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
BASE = (sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:5500").rstrip("/")

if __name__ == "__main__":
    paths = sorted((ROOT / "ceosuite/location-listing").glob("*.html"))
    assert paths
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        for width in (1440, 390):
            page = browser.new_page(viewport={"width": width, "height": 850}, reduced_motion="reduce")
            page.route("https://**/*", lambda route: route.abort())
            for path in paths:
                page.goto(f"{BASE}/{path.relative_to(ROOT).as_posix()}", wait_until="domcontentloaded")
                card = page.locator(".js-location-results > div:visible").first
                expect(card).to_be_visible()
                assert card.locator("img").first.bounding_box()["width"] > 100
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), path
                if page.locator(".js-page-prev[aria-disabled=true]").count() and page.locator(".js-page-next[aria-disabled=true]").count():
                    expect(page.locator(".js-pagination-container").first).to_be_hidden()
                expect(page.locator(".ceo-location-enquiry a").first).to_have_attribute("href", "../contact-us.html")
            print(f"{width}px: {len(paths)} city listings passed", flush=True)
            page.close()
        browser.close()
