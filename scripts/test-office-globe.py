"""Exercise both office globes against project-root Live Server."""
import sys

from playwright.sync_api import expect, sync_playwright

BASE = (sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:5500").rstrip("/")


def check(page, brand, mobile):
    page.goto(f"{BASE}/{brand}/", wait_until="domcontentloaded")
    page.keyboard.press("Escape")
    atlas = page.locator(".office-atlas")
    choices = atlas.locator(".atlas-choices button")
    expect(choices).to_have_count(13 if brand == "ceosuite" else 3)
    if brand == "ceosuite":
        expect(atlas.locator("#atlas-value")).to_have_text("All")
    pins = atlas.locator(".atlas-pin")
    expect(pins).to_have_count(12 if brand == "ceosuite" else 1)
    atlas.locator(".atlas-map").scroll_into_view_if_needed()
    stage = atlas.locator(".atlas-stage").bounding_box()
    globe = atlas.locator(".atlas-map").bounding_box()
    assert globe["width"] <= 860 and globe["width"] < stage["width"]
    assert globe["y"] - stage["y"] >= (64 if mobile else 144) - 1
    if not mobile:
        page.mouse.move(0, 0)
        initial = pins.first.evaluate("e=>e.style.left")
        page.wait_for_function("x=>document.querySelector('.atlas-pin').style.left!==x", arg=initial)
        atlas.locator(".atlas-map").hover(position={"x":8,"y":8})
        initial = pins.first.evaluate("e=>e.style.left")
        page.wait_for_function("x=>document.querySelector('.atlas-pin').style.left!==x", arg=initial)
        pin = atlas.get_by_role("button", name="Hong Kong office details")
        box = pin.bounding_box()
        page.mouse.move(box["x"]+box["width"]/2,box["y"]+box["height"]/2)
        expect(pin.locator("small").first).to_be_visible()
        expect(atlas.locator(".atlas-preview h3")).to_have_text("Hong Kong")
        frozen = pin.evaluate("e=>e.style.left")
        page.wait_for_timeout(200)
        assert pin.evaluate("e=>e.style.left") == frozen
        page.mouse.move(0,0)
        page.wait_for_function("x=>document.querySelector('.atlas-pin.inspected')===null && document.querySelector('[aria-label=\"Hong Kong office details\"]').style.left!==x",arg=frozen)
    pin = atlas.get_by_role("button", name="Hong Kong office details")
    pin.evaluate("el=>el.click()")
    expect(atlas).to_have_attribute("data-phase","details")
    expect(atlas.locator(".atlas-city")).to_have_text("Hong Kong")
    expect(atlas.locator(".atlas-towns text").first).to_be_visible()
    expect(atlas.locator(".atlas-rivers path").first).to_be_attached()
    atlas.get_by_role("button",name="Back to Globe").click()
    page.emulate_media(reduced_motion="reduce")
    destinations = set()
    for choice in choices.all():
        if brand == "ceosuite" and choice.text_content() == "All":
            continue
        atlas.locator("summary").click()
        choice.tap() if mobile else choice.click()
        city = choice.text_content()
        expect(atlas).to_have_attribute("data-phase","details")
        expect(atlas.locator(".atlas-plan svg")).to_be_visible()
        expect(atlas.locator(".atlas-list h3")).to_have_text((city if brand=="ceosuite" else "Hong Kong") + " offices")
        for link in atlas.locator(".atlas-list a").all():
            href = link.get_attribute("href")
            assert page.request.get(href).ok, href
            destinations.add(href)
    assert len(destinations) == (25 if brand == "ceosuite" else 2)
    if brand == "ceosuite":
        atlas.locator("summary").click()
        atlas.get_by_role("button",name="All",exact=True).click()
        expect(atlas.locator("#atlas-value")).to_have_text("All")
        expect(atlas.locator(".atlas-list")).to_be_hidden()
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        for width in (1440, 390):
            for brand in ("ceosuite", "workwise"):
                mobile = width == 390
                page = browser.new_page(viewport={"width": width, "height": 850}, is_mobile=mobile, has_touch=mobile)
                page.route("https://**/*", lambda route: route.abort())
                check(page, brand, mobile)
                page.close()
                print(f"{brand} at {width}px passed", flush=True)
        browser.close()
