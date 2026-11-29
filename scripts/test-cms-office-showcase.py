"""Apply CMS office edits to the real showcase templates on the local test server."""
import os
from playwright.sync_api import sync_playwright, expect

base = os.environ.get("TEST_BASE_URL", "http://127.0.0.1:8080").rstrip("/")
photo = "/workwise/img/uploads/sites/2/2026/07/3-Nan-Fung-683x1024.jpg"
address = "Centennial Tower, Level 21, 3 Temasek Avenue, Singapore"

with sync_playwright() as pw:
    browser = pw.chromium.launch()
    for brand, slug in [("ceosuite", "centennial-tower"), ("workwise", "nan-fung-tower")]:
        page = browser.new_page(reduced_motion="reduce")
        page.route("https://**/*", lambda route: route.abort())
        file = "location/" + slug + ".html"
        page.goto(base + "/" + brand + "/" + file, wait_until="load")
        row = {"id": slug, "file": file, "oldFile": file, "changed": ["address", "photo"],
               "address": address, "photo": photo, "name": slug, "city": "Singapore" if brand == "ceosuite" else "Hong Kong"}
        page.evaluate("row => {window.CMS_PUBLISHED = {officeChanges:[row],contact:{},defaults:{}}}", row)
        page.add_script_tag(url=base + "/shared/js/cms-content.js")
        if brand == "ceosuite":
            for section in ["#ceo-location-detail", "#ceo-location-detail-map"]:
                expect(page.locator(section).get_by_text(address, exact=True)).to_be_visible()
        else:
            image = page.locator("#workwise-location-detail-banner-slider .swiper-slide img").first
            expect(image).to_have_attribute("src", photo)
            image.evaluate("image => image.decode()")
            assert image.evaluate("image => image.naturalWidth > 0 && image.currentSrc.endsWith(image.getAttribute('src'))")
        print("PASS", brand, slug)
        page.close()
    browser.close()
