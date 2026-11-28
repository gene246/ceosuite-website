"""Regression checks for public navigation, phone overlays, Thai actions and arrow artwork."""
import json
import os
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

from playwright.sync_api import expect, sync_playwright


BASE = os.getenv("TEST_BASE_URL", "http://127.0.0.1:8080").rstrip("/")
BROWSER = os.getenv("TEST_BROWSER", "chromium")
ROOT = Path(__file__).resolve().parents[1]


def visit(page, path):
    response = page.goto(BASE + path, wait_until="domcontentloaded")
    assert response and response.ok, path
    expect(page.locator("html")).to_have_attribute("data-locale-ready", "true")


def vector_arrow(arrow):
    expect(arrow).to_be_visible()
    styles = arrow.evaluate("""el => {
        const icon = getComputedStyle(el, '::before');
        return {mask: icon.maskImage || icon.webkitMaskImage, width: icon.width,
                textSize: getComputedStyle(el).fontSize};
    }""")
    assert "svg+xml" in styles["mask"] and styles["width"] == "18px", styles
    assert styles["textSize"] == "0px", styles


def check_phone(page, width):
    page.set_viewport_size({"width": width, "height": 844})
    visit(page, "/en-sg/")
    menu = page.get_by_role("button", name="Open navigation", exact=True)
    close = page.get_by_role("button", name="Close navigation", exact=True)
    drawer = page.locator(".mobile-menu")
    expect(menu).to_have_attribute("aria-expanded", "false")
    expect(drawer).to_have_js_property("inert", True)
    for _ in range(12):
        page.keyboard.press("Tab")
        assert not page.evaluate("() => !!document.activeElement.closest('.mobile-menu')")
    menu.focus()
    menu.press("Enter")
    expect(menu).to_have_attribute("aria-expanded", "true")
    expect(close).to_be_focused()
    close.press("Escape")
    expect(drawer).to_have_js_property("inert", True)
    expect(menu).to_be_focused()

    visit(page, "/en-sg/compare-plans/")
    toggle = page.locator(".regional-dock-toggle")
    options = page.locator("#regional-dock-options")
    expect(toggle).to_be_visible()
    expect(options).to_be_hidden()
    view_office = page.locator(".oc-view").nth(1)
    assert view_office.evaluate("""el => {
        const r = el.getBoundingClientRect();
        return [0.2, 0.5, 0.8, 0.9].every(x => [0.25, 0.5, 0.75].every(y =>
            el.contains(document.elementFromPoint(r.left + r.width*x, r.top + r.height*y))));
    }"""), "Something covers the second comparison button"
    vector_arrow(view_office.locator(".oc-view-arrow"))
    toggle.click()
    expect(options.locator(".workspace-whatsapp")).to_be_visible()
    expect(options.locator(".workspace-call")).to_be_visible()
    options.locator(".workspace-call").focus()
    page.keyboard.press("Escape")
    expect(options).to_be_hidden()
    expect(toggle).to_be_focused()

    visit(page, "/workwise/en-hk/")
    expect(page.locator(".regional-dock-toggle")).to_be_visible()
    expect(page.locator("#regional-dock-options")).to_be_hidden()
    vector_arrow(page.locator(".ww-hero-actions .ww-arrow").first)


def check_booking(page):
    visit(page, "/workwise/en-hk/")
    page.locator("footer").get_by_role("link", name="Book a workspace", exact=True).click()
    page.wait_for_url("**/workwise/en-hk/get-in-touch/*type=booking*")
    booking_view = page.frame_locator("iframe[data-brand-view='workwise']:visible")
    expect(booking_view.locator("#guided-enquiry")).to_have_attribute("data-step", "space", timeout=12000)
    assert urlsplit(page.url).path == "/workwise/en-hk/get-in-touch/"
    assert parse_qs(urlsplit(page.url).query)["type"] == ["booking"]

    page.goto(BASE + "/workwise/zh-hk/booking/?booking_space=private-office", wait_until="domcontentloaded")
    page.wait_for_url("**/workwise/zh-hk/get-in-touch/*type=booking*")
    expect(page.locator("#guided-enquiry")).to_be_visible(timeout=12000)
    assert urlsplit(page.url).path.startswith("/workwise/zh-hk/")
    assert parse_qs(urlsplit(page.url).query)["booking_space"] == ["private-office"]


with sync_playwright() as playwright:
    browser = getattr(playwright, BROWSER).launch()
    settings = {"reduced_motion": "reduce", "viewport": {"width": 390, "height": 844},
                "has_touch": True, "is_mobile": True}
    if BROWSER == "webkit":
        settings["user_agent"] = playwright.devices["iPhone 13"]["user_agent"]
    context = browser.new_context(**settings)
    context.route("https://**/*", lambda route: route.abort())
    page = context.new_page()
    for width in (320, 390):
        check_phone(page, width)

    visit(page, "/th-th/")
    translations = json.loads((ROOT / "shared/data/localization/interface.json").read_bytes())["th"]
    labels = ("Find a Workspace", "Our Solutions", "Take a 3D Tour")
    expect(page.locator(".concept-actions a")).to_have_text([translations[label] for label in labels])

    check_booking(page)
    expect(page.locator(".regional-dock-toggle")).to_be_hidden()
    expect(page.locator(".regional-dock-options .workspace-whatsapp")).to_be_visible()
    context.close()
    desktop = browser.new_page(viewport={"width": 1440, "height": 900}, reduced_motion="reduce")
    desktop.route("https://**/*", lambda route: route.abort())
    visit(desktop, "/en-sg/")
    expect(desktop.locator(".regional-dock-toggle")).to_be_hidden()
    expect(desktop.locator(".regional-dock-options .workspace-whatsapp")).to_be_visible()
    browser.close()
print(f"{BROWSER}: frontend release regressions passed")
