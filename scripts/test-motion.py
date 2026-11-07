"""Test the shared motion on project-root Live Server, optionally at a build URL."""
import re
import sys

from playwright.sync_api import expect, sync_playwright

BASE = (sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:5500").rstrip("/") + "/"
PHOTO = ".concept-photos img:not([hidden])"


def slideshow(page, brand):
    path = "ceosuite/home.html" if brand == "ceosuite" else "workwise/workplace-solution-landing-page.html"
    page.goto(BASE + path, wait_until="domcontentloaded")
    intro = page.locator(".workspace-intro")
    for visit in ("arrival", "reload", "second reload"):
        if visit != "arrival":
            page.reload(wait_until="domcontentloaded")
        expect(intro.locator(".intro-perspective img")).to_be_visible()
        intro.get_by_role("button", name="Skip intro").click()
        expect(intro).to_have_count(0)
    page.mouse.move(0, 0)
    count = page.locator(".gallery-count")
    total = "07" if brand == "ceosuite" else "03"
    expect(count).to_have_text("02 / " + total, timeout=9000)
    caption = page.locator(".concept-gallery a")
    expect(caption).to_have_attribute("aria-live", "off")
    expected = "location/lujiazui-finance-plaza.html" if brand == "ceosuite" else "private-offices.html"
    assert caption.evaluate("a=>a.href") == BASE + brand + "/" + expected
    page.get_by_role("button", name="Pause photo motion").click()
    page.get_by_role("button", name="Resume photo motion").click()
    expect(count).to_have_text("03 / " + total, timeout=9000)
    page.get_by_role("button", name="Pause photo motion").click()
    page.get_by_role("button", name="Previous workspace photograph").click()
    page.get_by_role("button", name="Next workspace photograph").click()
    expect(caption).to_have_attribute("aria-live", "polite")
    caption.click()
    expect(page).to_have_url(re.compile("k11-atelier-victoria-dockside.html$|meeting-room.html$"))
    page.wait_for_load_state("domcontentloaded")
    expect(intro).to_have_count(0)
    assert "workspace-intro-out" not in page.evaluate("motionStarts")
    page.reload(wait_until="domcontentloaded")
    expect(intro).to_be_visible()
    page.keyboard.press("Escape")
    expect(intro).to_have_count(0)
    page.go_back()
    expect(intro).to_have_count(0)
    page.evaluate("sessionStorage.removeItem('workspace-photo-paused')")
    page.emulate_media(reduced_motion="reduce")
    page.goto(BASE + path)
    expect(intro).to_have_count(0)
    expect(count).to_have_text("01 / " + total)
    page.wait_for_timeout(6250)
    expect(count).to_have_text("01 / " + total)
    page.emulate_media(reduced_motion="no-preference")


def gallery(page, brand, touch):
    page.goto(BASE + brand + "/")
    for refresh in (False, True):
        if refresh:
            page.reload()
        page.wait_for_function("motionStarts.includes('workspace-enter')")
    frame = page.locator(".concept-photos")
    toggle = frame.get_by_role("button")
    expect(frame).to_have_class(re.compile("photo-moving"))
    if touch:
        toggle.tap()
    else:
        toggle.click()
    expect(toggle).to_have_attribute("aria-label", "Resume photo motion")
    expect(page.locator(PHOTO)).to_have_css("animation-play-state", "running, paused")
    page.reload()
    expect(toggle).to_have_attribute("aria-label", "Resume photo motion")
    toggle.focus()
    toggle.press("Enter")
    expect(frame).to_have_class(re.compile("photo-moving"))
    page.evaluate("window.scrollTo({top:document.body.scrollHeight,behavior:'instant'})")
    expect(frame).not_to_have_class(re.compile("photo-moving"))
    frame.scroll_into_view_if_needed()
    expect(frame).to_have_class(re.compile("photo-moving"))
    button = page.locator(".concept-finder button" if brand == "ceosuite" else ".concept-actions a").first
    button.hover()
    glint = button.evaluate("el => getComputedStyle(el,'::before').animationName")
    expected_glint = "workspace-glint" if brand == "ceosuite" and not touch else "none"
    assert glint == expected_glint, glint
    if touch:
        session = page.context.new_cdp_session(page)
        button.evaluate("el => el.scrollIntoView({block:'center',behavior:'instant'})")
        box = button.bounding_box()
        session.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [
            {"x": box["x"] + box["width"]/2, "y": box["y"] + box["height"]/2}
        ]})
        try:
            page.wait_for_function("el => parseFloat(getComputedStyle(el).scale) < 1", arg=button.element_handle(), timeout=2000)
        finally:
            session.send("Input.dispatchTouchEvent", {"type": "touchCancel", "touchPoints": []})
            session.detach()
        expect(button).not_to_have_attribute("data-touch-press", "")
    else:
        page.mouse.down()
        try:
            page.wait_for_function("el => parseFloat(getComputedStyle(el).scale) < 1", arg=button.element_handle())
        finally:
            page.mouse.move(0, 0)
            page.mouse.up()
    page.emulate_media(reduced_motion="reduce")
    expect(toggle).to_be_hidden()
    expect(page.locator(PHOTO)).to_have_css("animation-name", "none")
    page.reload()
    expect(page.locator(".concept-intro h1")).to_have_css("animation-name", "none")
    expect(page.locator(".gallery-preview").first).to_be_visible()
    page.emulate_media(reduced_motion="no-preference")


def scroll_header(page):
    header = page.locator("header")
    page.keyboard.press("Escape")
    page.evaluate("document.fonts.ready")
    page.evaluate("window.scrollTo({top:600,behavior:'instant'})")
    page.wait_for_function("document.querySelector('header').getBoundingClientRect().bottom < 1")
    page.evaluate("window.scrollBy({top:-4,behavior:'instant'})")
    page.wait_for_function("""() => {const r=document.querySelector('header').getBoundingClientRect();
      return r.bottom > 1 && r.bottom < r.height}""")
    page.evaluate("window.scrollBy({top:-160,behavior:'instant'})")
    expect(header).not_to_have_attribute("data-nav-moving", "")
    expect(header).to_have_css("opacity","1")
    page.evaluate("window.scrollTo({top:0,behavior:'instant'})")


def photo_pass(page):
    image = next(photo for photo in page.locator(".scroll-photograph").all()
                 if photo.evaluate("e=>e.offsetWidth>120 && e.offsetHeight>80"))
    for progress, centered in ((.04, False), (.53, True), (.96, False)):
        image.evaluate("""(e,p)=>{const r=e.getBoundingClientRect();
          scrollTo({top:scrollY+r.top-innerHeight+(r.height+innerHeight)*p,behavior:'instant'})}""",progress)
        page.wait_for_function("""([e,centered])=>{const v=Number(getComputedStyle(e).opacity);
          return centered ? v===1 : v<.9}""",arg=[image.element_handle(),centered])
    page.emulate_media(reduced_motion="reduce")
    expect(image).to_have_css("opacity","1")
    page.emulate_media(reduced_motion="no-preference")


def content(page):
    page.goto(BASE + "workwise/")
    card = page.locator(".wise-service-spaces-card-v3 .grid>.group").last
    card.evaluate("""el => {
      window.reveals = 0;
      const animate = el.animate;
      el.animate = function(...args) { window.reveals++; return animate.apply(this,args) };
    }""")
    card.scroll_into_view_if_needed()
    page.wait_for_function("window.reveals === 1")
    page.evaluate("window.scrollTo({top:0,behavior:'instant'})")
    page.wait_for_function("window.scrollY === 0")
    card.scroll_into_view_if_needed()
    page.evaluate("new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))")
    assert page.evaluate("window.reveals") == 1
    page.goto(BASE + "workwise/booking.html?space=Coworking&location=Nan%20Fung")
    page.locator("#booking-step1 .booking-step-next-btn").click()
    panel = page.locator("#booking-step2")
    expect(panel).to_be_visible()
    expect(panel).to_have_css("animation-name", "workspace-step")
    page.locator("button[data-step='1']:visible").first.press("Enter")
    expect(page.locator("#booking-step1")).to_have_css("animation-name", "none")
    page.goto(BASE + "workwise/blog/future-of-flexible-work-asia.html")
    line = page.locator(".article-reading-line")
    expect(line).to_have_css("display", "block")
    initial = line.evaluate("el => el.getBoundingClientRect().width")
    page.locator(".blog-content").evaluate("el => el.scrollIntoView({block:'end',behavior:'instant'})")
    page.wait_for_function("Math.abs(document.querySelector('.article-reading-line').getBoundingClientRect().width-innerWidth)<2")
    assert line.bounding_box()["width"] > initial


def brand_return(page):
    page.goto(BASE + "workwise/")
    pause = page.get_by_role("button", name="Pause photo motion")
    pause.click()
    page.locator("footer").get_by_role("link", name="CEO Suite Website").click()
    view = page.frame_locator('iframe[data-brand-view="ceosuite"]')
    view.get_by_role("button", name="Resume photo motion").click()
    expect(view.locator(".concept-photos")).to_have_class(re.compile("photo-moving"))
    page.go_back()
    page.locator(".concept-photos").scroll_into_view_if_needed()
    expect(pause).to_be_visible()
    expect(page.locator(".concept-photos")).to_have_class(re.compile("photo-moving"))
    expect(view.locator(".concept-photos")).not_to_have_class(re.compile("photo-moving"))


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        for touch, width in ((False, 1440), (True, 390)):
            context = browser.new_context(viewport={"width": width, "height": 850}, is_mobile=touch, has_touch=touch)
            context.route(re.compile("^https://"), lambda route: route.abort())
            context.add_init_script("window.motionStarts=[]; document.addEventListener('animationstart',e=>motionStarts.push(e.animationName))")
            page = context.new_page()
            page.set_default_timeout(8000)
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            for brand in ("ceosuite", "workwise"):
                slideshow(page, brand)
                gallery(page, brand, touch)
                page.goto(BASE + brand + "/")
                scroll_header(page)
                photo_pass(page)
            content(page)
            brand_return(page)
            assert not errors, errors
            print(f"{width}px galleries, entrances, scroll reveals, press feedback, booking, brand switching and reduced motion passed", flush=True)
            context.close()
        browser.close()
