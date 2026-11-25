"""Check the overview and building photos in both Singapore editions."""
import os
from playwright.sync_api import sync_playwright, expect

origin = os.environ["CMS_BROWSER_ORIGIN"]
cookie_name, cookie_value = os.environ["CMS_BROWSER_COOKIE"].split("=", 1)
expected = origin + os.environ["CMS_BROWSER_PHOTO"]

with sync_playwright() as pw:
    browser = pw.chromium.launch()
    context = browser.new_context(reduced_motion="reduce")
    context.add_cookies([{"name": cookie_name, "value": cookie_value, "url": origin}])
    context.route("https://**/*", lambda route: route.abort())
    page = context.new_page()
    for edition in ("en-sg", "zh-sg"):
        assert page.goto(origin + "/" + edition + "/", wait_until="domcontentloaded").status == 200
        page.evaluate("document.querySelector('.workspace-intro button')?.click()")
        atlas = page.locator(".office-atlas").first
        pin = atlas.get_by_role("button", name="Singapore Offices")
        expect(pin.locator("img")).to_have_attribute("src", expected)
        pin.evaluate("(element) => element.click()")
        building = atlas.get_by_role("button", name="Centennial Tower", exact=True)
        expect(building).to_be_attached()
        building.evaluate("(element) => element.click()")
        expect(atlas.locator(".atlas-building-popup img")).to_have_attribute("src", expected)
        detail = page.request.get(origin + "/" + edition + "/location/centennial-tower/")
        assert "/shared/cms-media/" not in detail.text(), "The globe slot must not rewrite the office detail or share photos."
    browser.close()
