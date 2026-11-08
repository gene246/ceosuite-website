"""Check the Office Services photo accordion via project-root Live Server."""
import sys
from playwright.sync_api import expect, sync_playwright

BASE = (sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:5500").rstrip("/")
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    for width in (1440, 390):
        page = browser.new_page(viewport={"width": width, "height": 820}, reduced_motion="reduce",
                                has_touch=width == 390, is_mobile=width == 390)
        page.route("https://**/*", lambda route: route.abort())
        page.goto(BASE + "/ceosuite/office-services.html")
        gallery = page.locator(".office-squeeze")
        panels = gallery.locator(".squeeze-panel")
        expect(panels).to_have_count(25)
        expect(gallery.locator(".squeeze-panel:visible")).to_have_count(6 if width == 1440 else 3)
        for link in gallery.locator(".squeeze-caption a").all():
            assert page.request.get(link.get_attribute("href")).ok
        opener = gallery.locator(".squeeze-strip:visible").first
        opener.tap() if width == 390 else opener.click()
        active = gallery.locator(".expanded")
        expect(active.locator("h3")).to_have_text("Ping An Finance Center")
        assert active.evaluate("e=>getComputedStyle(e).transitionDuration") == "0s"
        gallery.get_by_role("button", name="Next office").click()
        page.keyboard.press("End")
        expect(gallery.locator(".squeeze-count")).to_have_text("25 / 25")
        gallery.get_by_role("button", name="Next office").click()
        expect(active.locator("h3")).to_have_text("Hyundai I-Park Tower")
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        page.goto(BASE + "/workwise/locations.html")
        expect(panels).to_have_count(2)
        expect(active.locator("h3")).to_have_text("Nan Fung Tower")
        expect(active.locator("a")).to_have_attribute("href", BASE + "/workwise/location/nan-fung-tower.html")
        opener = gallery.get_by_role("button", name="Show Chinachem Tower, Hong Kong")
        opener.tap() if width == 390 else opener.click()
        expect(active.locator("h3")).to_have_text("Chinachem Tower")
        expect(active.locator("p")).to_contain_text("Hong Kong")
        expect(active.locator("a")).to_have_attribute("href", BASE + "/workwise/location/work-wise-hong-kong-2.html")
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        gallery.get_by_role("button", name="Next office").click()
        expect(active.locator("h3")).to_have_text("Nan Fung Tower")
        print(f"{width}px CEO SUITE and Work Wise office carousels passed", flush=True)
        page.close()
    browser.close()
