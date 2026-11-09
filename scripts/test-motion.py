"""Test the shared motion on project-root Live Server, optionally at a build URL."""
import re
import sys

from playwright.sync_api import expect, sync_playwright

BASE = (sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:5500").rstrip("/") + "/"
PHOTO = ".concept-photos img:not([hidden], [aria-hidden=true])"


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
    assert page.locator(".concept-photos").evaluate("e=>getComputedStyle(e,'::before').content") == "none"
    page.mouse.move(0, 0)
    count = page.locator(".gallery-count")
    total = "07" if brand == "ceosuite" else "03"
    expect(page.get_by_role("button", name=re.compile(r"(Pause|Resume) photo motion"))).to_have_count(0)
    next_photo = page.get_by_role("button", name="Next workspace photograph")
    if brand == "workwise":
        next_photo.hover()
        next_photo.focus()
    else:
        expect(next_photo).to_have_count(0)
    expect(count).to_have_text("02 / " + total, timeout=5000)
    caption = page.locator(".concept-gallery a")
    expect(caption).to_have_attribute("aria-live", "off")
    expected = "location/lujiazui-finance-plaza.html" if brand == "ceosuite" else "private-offices.html"
    assert caption.evaluate("a=>a.href") == BASE + brand + "/" + expected
    page.wait_for_function("""() => {
      const frame = document.querySelector('.concept-photos');
      const images = [...frame.querySelectorAll('img:not([hidden])')];
      const old = images.find(img=>img.getAttribute('aria-hidden')==='true');
      const next = images.find(img=>img!==old);
      return images.length===2 && old && old.naturalWidth && next.naturalWidth &&
        getComputedStyle(old).opacity==='1' && Number(getComputedStyle(next).opacity)>0 &&
        Number(getComputedStyle(next).opacity)<1;
    }""",timeout=4500)
    expect(count).to_have_text("03 / " + total, timeout=5000)
    if brand == "workwise":
        page.get_by_role("button", name="Previous workspace photograph").click()
        expect(count).to_have_text("02 / " + total)
        page.get_by_role("button", name="Next workspace photograph").click()
        expect(count).to_have_text("03 / " + total)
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
    page.emulate_media(reduced_motion="reduce")
    page.goto(BASE + path)
    expect(intro).to_have_count(0)
    expect(count).to_have_text("01 / " + total)
    page.wait_for_timeout(4000)
    expect(count).to_have_text("01 / " + total)
    page.emulate_media(reduced_motion="no-preference")


def gallery(page, brand, touch):
    page.goto(BASE + brand + "/")
    for refresh in (False, True):
        if refresh:
            page.reload()
        page.wait_for_function("motionStarts.includes('workspace-enter')")
    frame = page.locator(".concept-photos")
    expect(frame).to_have_class(re.compile("photo-moving"))
    expect(frame.get_by_role("button")).to_have_count(0)
    expect(page.locator(PHOTO)).to_have_css("animation-play-state", "running")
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
    expect(page.locator(PHOTO)).to_have_css("animation-name", "none")
    page.reload()
    expect(page.locator(".concept-intro h1")).to_have_css("animation-name", "none")
    expect(page.locator(".gallery-preview")).to_have_count(0 if brand == "ceosuite" else 2)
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


def company_profile(page, path):
    page.goto(BASE + path)
    page.keyboard.press("Escape")
    details = page.locator(".company-profile")
    summary = details.locator("summary")
    image = page.locator(".ceo-text-and-image img").first
    summary.evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
    expect(image).to_have_css("border-top-width", "1px")
    assert image.evaluate("""e=>{const wrapper=getComputedStyle(e.parentElement);
      return wrapper.borderRightWidth==='0px' && wrapper.boxShadow==='none' &&
        getComputedStyle(e).clipPath==='none'}""")

    # Sample the real layout halfway through each animation, including a reversal.
    closed = details.evaluate("e=>e.offsetHeight")
    def halfway():
        return details.evaluate("""e=>{const a=e.getAnimations()[0];a.pause();
          a.currentTime=a.effect.getTiming().duration/2;return e.getBoundingClientRect().height}""")

    summary.press("Enter")
    opening = halfway()
    assert opening > closed + 2
    details.evaluate("e=>e.getAnimations()[0].finish()")
    expect(details).not_to_have_attribute("data-moving", "open")
    expanded = details.evaluate("e=>e.offsetHeight")
    assert expanded > opening + 2
    summary.press("Space")
    closing = halfway()
    assert closed + 2 < closing < expanded - 2
    summary.press("Enter")
    assert closing < halfway() < expanded
    details.evaluate("e=>e.getAnimations()[0].finish()")
    expect(details).not_to_have_attribute("data-moving", "open")
    summary.click()
    expect(details).not_to_have_attribute("open", "")
    assert details.evaluate("e=>e.offsetHeight") == closed

    page.emulate_media(reduced_motion="reduce")
    def anchors():
        return page.evaluate("""()=>['.ceo-text-and-image img','.company-profile summary']
          .map(s=>scrollY+document.querySelector(s).getBoundingClientRect().top)""")

    before = anchors()
    summary.click()
    assert details.evaluate("e=>e.open && !e.getAnimations().length")
    assert all(abs(a-b) < 1 for a,b in zip(before,anchors()))
    summary.click()
    assert details.evaluate("e=>!e.open && !e.getAnimations().length")
    page.emulate_media(reduced_motion="no-preference")


def surface_motion(page, touch):
    page.goto(BASE + "ceosuite/compare-plans.html")
    page.keyboard.press("Escape")
    plan = page.locator(".plan-grid article").first
    expect(plan).to_have_attribute("data-workspace-panel", "")
    plan.locator("a").focus()
    page.wait_for_function("e=>getComputedStyle(e).boxShadow!=='none'",arg=plan.element_handle())
    if not touch:
        plan.hover()
        expect(plan).to_have_css("translate", "0px -4px")
    page.goto(BASE + "workwise/coworking.html")
    page.keyboard.press("Escape")
    section = page.locator(".workwise-inclusions")
    section.scroll_into_view_if_needed()
    expect(section).to_have_attribute("data-section-edge", "drawn")
    assert section.evaluate("e=>getComputedStyle(e,'::before').animationName") == "workspace-rule-draw"
    page.emulate_media(reduced_motion="reduce")
    assert section.evaluate("e=>getComputedStyle(e,'::before').animationName") == "none"
    page.emulate_media(reduced_motion="no-preference")


def brand_return(page):
    page.goto(BASE + "workwise/")
    page.locator("footer").get_by_role("link", name="CEO Suite Website").click()
    view = page.frame_locator('iframe[data-brand-view="ceosuite"]')
    expect(view.locator(".concept-photos")).to_have_class(re.compile("photo-moving"))
    page.go_back()
    page.locator(".concept-photos").scroll_into_view_if_needed()
    expect(page.locator(".concept-photos")).to_have_class(re.compile("photo-moving"))
    expect(view.locator(".concept-photos")).not_to_have_class(re.compile("photo-moving"))


def check_heading_wrap(page):
    heading = page.get_by_role("heading", name="Offices with On-Site Support", exact=True)
    page.evaluate("document.fonts.ready")
    # Character positions catch a hyphen moving to a different line even if height is unchanged.
    positions = """heading => {
        const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
        const range = document.createRange(), left = heading.getBoundingClientRect().left;
        const result = [heading.offsetHeight];
        while (walker.nextNode()) {
            const node = walker.currentNode;
            for (let i=0; i<node.length; i++) {
                if (!node.data[i].trim()) continue;
                range.setStart(node,i);
                range.setEnd(node,i+1);
                result.push(Math.round(range.getBoundingClientRect().left-left));
            }
        }
        return result;
    }"""
    original = heading.evaluate(positions)
    heading.evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
    words = heading.locator(".workspace-motion-word")
    page.wait_for_function("entries.some(e=>e.id==='section-title' && e.text==='Offices with On-Site Support')")
    assert heading.evaluate(positions) == original
    expect(words).to_have_count(0)
    assert heading.evaluate(positions) == original


def typography(context):
    page = context.new_page()
    page.goto(BASE + "ceosuite/contact-us.html#gf_2")
    page.keyboard.press("Escape")
    popup = page.locator(".ceo-book-tour-popup")
    panel = popup.locator(":scope > div")
    viewport = page.viewport_size
    for width, height in ((1536,695),(390,844),(320,568),(740,320)):
        page.set_viewport_size({"width":width,"height":height})
        box = panel.bounding_box()
        assert box and box["y"] >= 0 and box["y"] + box["height"] <= height + 1
        assert panel.locator(":scope > .relative").evaluate("e=>e.scrollWidth<=e.clientWidth+1")
        for action in popup.locator("[data-channel]").all():
            action.click(trial=True)
        popup.locator(".close-button").click(trial=True)
    popup.locator(".close-button").click()
    expect(popup).to_be_hidden()
    page.set_viewport_size(viewport)
    page.add_init_script("""window.entries = [];
        window.replays = new Map();
        const schedule = window.setInterval, clear = window.clearInterval;
        window.setInterval = (fn,ms,...args) => {
          const id = schedule(fn,ms,...args);
          if (ms === 30000) replays.set(id,fn);
          return id;
        };
        window.clearInterval = id => { replays.delete(id); clear(id); };
        const animate = Element.prototype.animate;
        Element.prototype.animate = function(...args) {
          const a = animate.apply(this,args);
          queueMicrotask(() => entries.push({id:a.id, text:this.textContent.trim(),
            delay:a.effect.getTiming().delay, withIntro:!!document.querySelector('.workspace-intro')}));
          return a;
        }""")
    for brand, path, label in (
        ("ceosuite", "partner-page.html", ".ceo-premium-workspace h5"),
        ("workwise", "locations.html", ".wise-service-spaces-card-v3 h4"),
    ):
        page.goto(BASE + brand + "/", wait_until="domcontentloaded")
        for reload in (False, True):
            if reload:
                page.reload(wait_until="domcontentloaded")
            title = page.locator("#home-title")
            original = title.text_content()
            page.get_by_role("button", name="Skip intro").click()
            page.wait_for_function("entries.some(e=>e.id==='hero-focus')")
            words = page.evaluate("entries.filter(e=>e.id==='hero-focus')")
            assert all(not w["withIntro"] for w in words)
            assert words[-1]["delay"] > words[0]["delay"]
            expect(title.locator(".workspace-motion-word")).to_have_count(0)
            assert page.evaluate("entries.some(e=>e.id==='title-shine')")
            assert original == title.text_content() and title.locator("em").count() == 1
        heading = page.locator(label).first
        heading.evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
        word = heading.text_content().strip()
        count = "(word)=>entries.filter(e=>e.id==='section-title' && e.text===word).length"
        page.wait_for_function("word=>(" + count + ")(word)>0", arg=word)
        entered = page.evaluate(count, word)
        expect(heading.locator(".workspace-motion-word")).to_have_count(0)
        page.evaluate("replays.forEach(fn=>fn())")
        assert page.evaluate(count, word) == entered
        if brand == "ceosuite":
            card = page.locator(".ceo-premium-workspace .swiper-slide > a.group").first
            card.scroll_into_view_if_needed()
            page.wait_for_function("entries.some(e=>e.id==='workspace-card')")
            expect(card).to_have_attribute("href", re.compile(r".+\.html"))
        page.evaluate("scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'})")
        expect(heading).not_to_be_in_viewport()
        page.wait_for_timeout(100)
        before = page.evaluate(count, word)
        page.evaluate("replays.forEach(fn=>fn())")
        assert page.evaluate(count, word) == before
        page.goto(BASE + brand + "/" + path, wait_until="domcontentloaded")
        page.wait_for_function("entries.some(e=>e.id==='hero-focus')")
        page.emulate_media(reduced_motion="reduce")
        page.reload(wait_until="domcontentloaded")
        assert page.evaluate("replays.size") == 0
        assert not page.evaluate("entries.some(e=>['hero-focus','section-title','workspace-card'].includes(e.id))")
        page.emulate_media(reduced_motion="no-preference")
    for brand in ("ceosuite", "workwise"):
        page.goto(BASE + brand + "/terms-of-use.html", wait_until="domcontentloaded")
        page.keyboard.press("Escape")
        waiver = page.get_by_role("heading", name="Waiver", exact=True)
        waiver.evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
        page.wait_for_function("entries.some(e=>e.id==='section-title' && e.text==='Waiver')")
        assert page.evaluate("getComputedStyle(document.scrollingElement).scrollSnapType") == "none"
        expect(waiver.locator(".workspace-motion-word")).to_have_count(0)
        before = page.evaluate("scrollY")
        page.mouse.wheel(0, -137)
        page.wait_for_function("y=>scrollY<y", arg=before)
        assert abs(before - page.evaluate("scrollY") - 137) < 2
    page.goto(BASE + "ceosuite/", wait_until="domcontentloaded")
    page.keyboard.press("Escape")
    check_heading_wrap(page)
    offices = page.locator("select[data-tour-office]")
    values = offices.locator("option").all_text_contents()
    offices.evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
    assert not page.evaluate("entries.some(e=>e.id==='section-title' && e.text==='Choose')")
    assert offices.locator("option").all_text_contents() == values
    assert offices.locator(".workspace-motion-word").count() == 0
    page.goto(BASE + "workwise/faqs.html", wait_until="domcontentloaded")
    page.keyboard.press("Escape")
    question = page.locator(".faq-question:visible").nth(1)
    question.evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
    previous = question.get_attribute("aria-expanded")
    question.click()
    expect(question).not_to_have_attribute("aria-expanded", previous)
    page.close()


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
            surface_motion(page, touch)
            company_profile(page, "ceosuite/")
            if not touch:
                page.set_viewport_size({"width": 1920, "height": 900})
                company_profile(page, "ceosuite/home.html")
                page.set_viewport_size({"width": width, "height": 850})
            brand_return(page)
            typography(context)
            assert not errors, errors
            print(f"{width}px galleries, entrances, scroll reveals, press feedback, booking, brand switching and reduced motion passed", flush=True)
            context.close()
        browser.close()
