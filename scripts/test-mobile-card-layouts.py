"""Check phone spotlight positions and responsive card layouts against the built site."""
import os
from playwright.sync_api import expect, sync_playwright

BASE = os.getenv("TEST_BASE_URL", "http://127.0.0.1:8080").rstrip("/")


def centered(container, card):
    offset = card.evaluate("""(slide, track) => {
        const box = slide.getBoundingClientRect(), bounds = track.getBoundingClientRect();
        return box.left + box.width / 2 - bounds.left - bounds.width / 2;
    }""", container.element_handle())
    assert abs(offset) < 2, (container, card, offset)


def full_header(page):
    header = page.locator("header.workspace-header, header.ww-header")
    expect(header).to_be_visible()
    assert header.evaluate("""el => {
        const {left,right}=el.getBoundingClientRect(), width=document.documentElement.clientWidth;
        return Math.abs(left)<1 && Math.abs(right-width)<1 && document.documentElement.scrollWidth<=width+1;
    }"""), page.url


def squeeze_fits(window, gallery):
    assert gallery.locator(".expanded").evaluate("""(card, rail) => {
        const r=rail.getBoundingClientRect(), active=card.getBoundingClientRect();
        const last=rail.querySelector('.home-squeeze-strip').lastElementChild.getBoundingClientRect();
        return Math.abs(active.left-r.left)<1 && Math.abs(active.width/r.width-.76)<.015 &&
            Math.abs(last.right-r.right)<2;
    }""", window.element_handle())


def phone(page, width):
    page.set_viewport_size({"width": width, "height": 844})
    page.goto(BASE + "/en-sg/", wait_until="domcontentloaded")
    rail = page.locator(".ceo-premium-workspace .swiper")
    expect(rail.locator(".swiper-slide-active")).to_be_visible()
    assert rail.evaluate("e => e.swiper.params.loop")
    for count in (1, 2, 3, 0, 1):
        rail.evaluate("e => e.swiper.slideNext(0)")
        expect(rail.locator(".swiper-slide-active")).to_have_attribute("data-swiper-slide-index", str(count))
        centered(rail, rail.locator(".swiper-slide-active"))
    full_header(page)
    gallery = page.locator(".home-office-squeeze")
    window = gallery.locator(".home-squeeze-window")
    for expected in ("02", "03", "04", "01"):
        gallery.get_by_role("button", name="Next office").tap()
        expect(gallery.locator(".squeeze-count")).to_contain_text(expected)
        expect(gallery.locator(".squeeze-panel")).to_have_count(5)
        squeeze_fits(window, gallery)
    gallery.get_by_role("button", name="Previous office").tap()
    expect(gallery.locator(".squeeze-count")).to_contain_text("04")
    expect(gallery.locator(".squeeze-panel")).to_have_count(5)
    squeeze_fits(window, gallery)
    stories = page.locator(".perspective-stories")
    stories.get_by_label("Next testimonial").tap()
    expect(stories.locator("figure:visible")).to_have_count(3)
    centered(stories.locator(".stagger-track"), stories.locator('figure[data-side="0"]'))
    assert stories.evaluate("""section => {
        const track=section.querySelector('.stagger-track').getBoundingClientRect();
        const left=section.querySelector('[data-side="-1"]').getBoundingClientRect();
        const center=section.querySelector('[data-side="0"]').getBoundingClientRect();
        const right=section.querySelector('[data-side="1"]').getBoundingClientRect();
        return left.right>track.left && right.left<track.right &&
            center.left-track.left>15 && track.right-center.right>15;
    }""")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")

    page.goto(BASE + "/en-sg/office-services/", wait_until="domcontentloaded")
    arc = page.locator(".office-arc")
    arc.get_by_role("button", name="Next office").tap()
    centered(arc.locator(".arc-stage"), arc.locator(".arc-active"))
    expect(arc.locator(".arc-active a")).to_be_visible()
    full_header(page)

    page.goto(BASE + "/workwise/en-hk/spaces/", wait_until="domcontentloaded")
    cards = page.locator(".ww-directory-card")
    expect(cards).to_have_count(4)
    for card in cards.all():
        for action in card.locator(".ww-directory-actions a").all():
            box, parent = action.bounding_box(), card.bounding_box()
            assert box["x"] >= parent["x"] and box["x"] + box["width"] <= parent["x"] + parent["width"] + 1

    page.goto(BASE + "/workwise/en-hk/location-work-wise/", wait_until="domcontentloaded")
    offices = page.locator(".office-expanding")
    offices.get_by_role("button", name="Next office").tap()
    expect(offices.locator(".squeeze-count")).to_contain_text("02")
    centered(offices.locator(".squeeze-track"), offices.locator(".expanded"))
    assert offices.get_by_role("status").bounding_box()["width"] <= 1

    page.goto(BASE + "/workwise/en-hk/", wait_until="domcontentloaded")
    benefits = page.locator(".ww-benefits")
    expect(benefits).to_be_visible()
    boxes = benefits.locator(":scope > *").evaluate_all("els => els.map(el => el.getBoundingClientRect().toJSON())")
    assert all(b["width"] >= benefits.bounding_box()["width"] - 1 for b in boxes)
    assert all(a["y"] + a["height"] <= b["y"] for a, b in zip(boxes, boxes[1:]))
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")
    full_header(page)


with sync_playwright() as p:
    browser = getattr(p, os.getenv("TEST_BROWSER", "chromium")).launch()
    page = browser.new_page(is_mobile=True, has_touch=True, reduced_motion="reduce")
    page.route("https://**/*", lambda route: route.abort())
    for width in (320, 390, 430):
        phone(page, width)
        print(f"Passed mobile card layouts at {width}px", flush=True)
    page.goto(BASE + "/en-sg/", wait_until="domcontentloaded")
    gallery = page.locator(".home-office-squeeze")
    window = gallery.locator(".home-squeeze-window")
    page.emulate_media(reduced_motion="no-preference")
    window.scroll_into_view_if_needed()
    if browser.browser_type.name == "chromium":
        box = window.bounding_box()
        start_x, y = box["x"] + .72 * box["width"], box["y"] + 45
        session = page.context.new_cdp_session(page)
        for event, points in (("touchStart", [{"x": start_x, "y": y}]),
                              ("touchMove", [{"x": start_x - 100, "y": y + 4}]), ("touchEnd", [])):
            session.send("Input.dispatchTouchEvent", {"type": event, "touchPoints": points})
        session.detach()
    else:
        gallery.get_by_role("button", name="Next office").tap()
    expect(gallery.locator(".squeeze-count")).to_contain_text("02")
    expect(gallery.locator(".squeeze-panel")).to_have_count(5)
    squeeze_fits(window, gallery)
    page.set_viewport_size({"width": 1280, "height": 900})
    page.wait_for_function("() => document.querySelector('.ceo-premium-workspace .swiper').swiper.params.slidesPerView === 4")
    rail = page.locator(".ceo-premium-workspace .swiper")
    expect(rail.locator(".swiper-slide-active")).to_be_visible()
    assert not rail.evaluate("e => e.swiper.params.centeredSlides")
    assert not rail.evaluate("e => e.swiper.params.loop")
    assert rail.evaluate("e => e.swiper.slides.every(slide => !slide.hasAttribute('data-swiper-slide-index'))")
    expect(page.locator(".perspective-stories figure:visible").first).to_be_visible()
    browser.close()
