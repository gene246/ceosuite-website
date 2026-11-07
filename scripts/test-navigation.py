"""Exercise real menu links, partial visits and history on project-root Live Server."""
import re
from playwright.sync_api import expect, sync_playwright

BASE = "http://127.0.0.1:5500/"


def mark(page):
    page.wait_for_function("!!window.BrandNavigation")
    page.evaluate("window.originalHeader = document.querySelector('header')")


def same_document(page):
    assert page.evaluate("window.originalHeader === document.querySelector('header')")


def brand_journey(page, width):
    page.set_viewport_size({"width": width, "height": 850})
    page.goto(BASE)
    expect(page).to_have_url(BASE + "ceosuite/")
    mark(page)
    if width < 1024:
        page.locator(".header-menu-btn:visible").click()
        menu = page.locator(".mobile-menu.active")
        menu.get_by_role("button", name="About Us submenu").click()
    else:
        menu = page.locator(".desktop-menu")
        menu.locator(".about-us-menu > a").hover()
    menu.get_by_role("link", name="Our Brands", exact=True).click()
    expect(page).to_have_url(re.compile(r"/ceosuite/our-brands.html$"))
    same_document(page)
    assert not page.locator(".mobile-menu.active").count()
    page.go_back()
    expect(page.locator(".concept-hero")).to_be_visible()
    same_document(page)
    page.go_forward()
    card = page.locator("main a[href*='workwise/']")
    expect(card).to_be_visible()
    card.click()
    expect(page).to_have_url(re.compile(r"/workwise/(index.html)?$"))
    mark(page)
    page.locator('.concept-actions a[href$="booking.html"]').click()
    expect(page.locator("#booking-step1")).to_be_visible()
    same_document(page)
    page.locator('label[for="private-office"]').click()
    expect(page.locator("#loc-nan-fung-tower")).to_be_disabled()
    page.locator('label[for="coworking-zone"]').click()
    page.locator('label[for="loc-nan-fung-tower"]').click()
    page.locator("#booking-step1 .booking-step-next-btn").click()
    page.locator('#booking-step2 [name="date"]').fill("2027-12-10")
    page.locator("[data-wizard-next]").click()
    expect(page.locator("#booking-step3")).to_be_visible()
    expect(page.locator('#booking-step3 [name="location"]')).to_have_value("Nan Fung Tower")
    same_document(page)
    page.locator("footer").get_by_role("link", name="CEO Suite Website").click()
    expect(page).to_have_url(BASE + "ceosuite/")
    assert len(page.context.pages) == 1


def filters_and_article(page):
    mark(page)
    region = page.locator(".ceo-location-near-you")
    region.locator(".custom-dropdown .selected-text").click()
    region.locator('li[data-value="hong-kong"]').click()
    expect(region.locator(".selected-text").first).to_have_text("Hong Kong")
    expect(region.locator("a[data-location]").first).to_have_attribute("data-location", "hong-kong")
    page.go_back()
    expect(region.locator(".selected-text").first).to_have_text("Singapore")
    same_document(page)

    page.goto(BASE + "ceosuite/locations.html")
    mark(page)
    dropdown = page.locator('.custom-dropdown:has(input[name="location"])')
    dropdown.locator(".selected-text").click()
    dropdown.locator('li[data-slug="singapore"]:not([aria-disabled="true"])').click()
    expect(page).to_have_url(re.compile("ceo_loc=singapore"))
    same_document(page)
    expect(dropdown).not_to_have_class(re.compile(r"\bactive\b"))
    page.go_back()
    expect(page.locator(".js-location-showing")).to_have_text("Showing 25 locations")
    same_document(page)

    page.goto(BASE + "workwise/blogs.html")
    mark(page)
    article = page.locator("main a.group:has(h6)").first
    article.click()
    copy = page.get_by_role("button", name="Copy page link")
    expect(copy).to_be_visible()
    same_document(page)
    copy.click()
    assert page.evaluate("navigator.clipboard.readText()") == page.url
    page.locator("main [data-article-back]").click()
    expect(article).to_be_visible()
    same_document(page)

    page.goto(BASE + "workwise/space/for-teams-who-need-focus-and-privacy.html")
    mark(page)
    page.locator('main a[href*="booking_space=private-office"]').first.click()
    expect(page.locator("#private-office")).to_be_checked()
    same_document(page)

    page.goto(BASE + "ceosuite/blog/5-things-only-startup-business-owners-understand-2.html")
    mark(page)
    page.locator('footer a[href$="privacy-policy.html"]').first.click()
    expect(page.locator("html")).to_have_attribute("data-page", "privacy-policy")
    page.go_back()
    expect(page.locator("[data-copy-page]")).to_be_visible()
    same_document(page)


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        context = browser.new_context(reduced_motion="reduce", permissions=["clipboard-read", "clipboard-write"])
        context.route(re.compile("^https://"), lambda route: route.abort())
        page = context.new_page()
        page.set_default_timeout(6500)
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.on("response", lambda r: errors.append(f"{r.status} {r.url}") if r.status >= 400 and r.url.startswith(BASE) else None)
        for width in (320, 390, 768, 1024, 1440):
            brand_journey(page, width)
            print(f"{width}px menu, booking and return link passed", flush=True)
        filters_and_article(page)
        assert not errors, errors
        print("Filters, clipboard, history and persistent document checks passed")
        browser.close()
