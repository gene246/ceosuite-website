"""Check recovered accordion templates on project-root Live Server."""
from pathlib import Path
import re
import sys
from urllib.parse import unquote

from playwright.sync_api import expect, sync_playwright

BASE = (sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:5500").rstrip("/") + "/"
ROOT = Path(__file__).resolve().parents[1]


def inventory(page):
    page.emulate_media(reduced_motion="reduce")
    total = 0
    routes = 0
    for brand in ("ceosuite", "workwise"):
        for path in sorted((ROOT / brand).rglob("*.html")):
            if "partials" in path.parts or not re.search(
                r"<details\b|(?:faq-question|postition-title|button-collpase|show-location-compare-list)[\s\x22]", path.read_text(encoding="utf8")
            ):
                continue
            page.goto(BASE + path.relative_to(ROOT).as_posix(), wait_until="domcontentloaded")
            total += page.evaluate("""() => {
              const items = document.querySelectorAll('main .faq-content:has(.faq-question),main .position-list:has(.postition-title),main .available-service-button-collpase,.js-compare-mobile');
              for (const item of items) {
                const button=item.querySelector('button[aria-controls]');
                const panel=document.getElementById(button?.getAttribute('aria-controls'));
                if (!panel || !(button.textContent.trim() || button.ariaLabel)) throw Error('Missing disclosure or label: '+location.pathname);
                for (const open of [!item.classList.contains('active'),item.classList.contains('active')]) {
                  button.click();
                  if (panel.inert===open || item.classList.contains('active')!==open ||
                      button.getAttribute('aria-expanded')!==String(open)) throw Error('Toggle failed: '+location.pathname);
                  const track=panel.closest('.disclosure-track');
                  if (!open && track.offsetHeight!==0) throw Error('Closed gap');
                  if (track.getAnimations().length) throw Error('Reduced motion ignored');
                }
              }
              const summaries=document.querySelectorAll('main details > summary');
              for (const s of summaries) {
                const initial=s.parentElement.open;s.click();
                if (s.parentElement.open===initial) throw Error('Native disclosure failed');
                s.click();
              }
              return items.length+summaries.length;
            }""")
            routes += 1
    print(f"{routes} routes, {total} disclosure instances passed", flush=True)


def check_motion(page, path, selector, touch):
    page.goto(BASE + path, wait_until="domcontentloaded")
    page.keyboard.press("Escape")
    items = page.locator(selector + ":visible")
    first = items.first
    first_button = first.locator("button[aria-controls]").first
    if first_button.get_attribute("aria-expanded") == "false" and items.count() > 1:
        first_button.press("Enter")
    target = items.nth(1) if items.count() > 1 else first
    button = target.locator("button[aria-controls]").first
    button.evaluate("b=>b.scrollIntoView({block:'center',behavior:'instant'})")
    page.wait_for_timeout(380)
    button.evaluate("""b=>document.addEventListener('click',()=>{
      window.disclosureStart=[b.getBoundingClientRect().top,scrollY];
    },{capture:true,once:true})""")
    track = target.locator(".disclosure-track").first
    button.tap() if touch else button.click()
    y, scroll_before = page.evaluate("disclosureStart")
    expect(button).to_have_attribute("aria-expanded", "true")
    page.wait_for_function("t=>t.offsetHeight>0", arg=track.element_handle())
    track.evaluate("t=>Promise.all(t.getAnimations().map(a=>a.finished))")
    full = track.bounding_box()["height"]
    after_y = button.bounding_box()["y"]
    assert full > 10 and (abs(after_y-y) < 3 or
                          (page.evaluate("scrollY") == 0 and 0 < after_y <= y and scroll_before < y)), path
    button.press("Space")
    page.wait_for_function("([t,h])=>t.offsetHeight>0 && t.offsetHeight<h-1", arg=[track.element_handle(),full])
    button.press("Enter")
    expect(button).to_have_attribute("aria-expanded", "true")
    track.evaluate("t=>Promise.all(t.getAnimations().map(a=>a.finished))")
    assert abs(track.bounding_box()["height"] - full) < 1
    button.press("Space")
    expect(track).to_be_hidden()
    assert track.evaluate("t=>t.offsetHeight") == 0
    if selector == ".position-list":
        target.locator(".apply-btn").click()
        dialog = page.locator(".career-form")
        expect(dialog).to_be_visible()
        expect(dialog.locator("#career-position")).to_have_text(button.inner_text())
        email = dialog.locator('[data-template="career"]')
        if email.get_attribute("href").startswith("mailto:"):
            assert button.inner_text() in unquote(email.get_attribute("href"))
        expect(button).to_have_attribute("aria-expanded","false")
        dialog.locator(".close-button").click()
    search = page.locator("#faqSearch")
    hidden_questions = page.locator(".faq-tab-content:not(.active) .faq-content:has(.faq-question)")
    if search.count() and hidden_questions.count():
        other = hidden_questions.first.element_handle()
        phrase = other.query_selector(".faq-answer").text_content().strip()[:40]
        search.fill(phrase)
        page.wait_for_function("e=>!e.parentElement.inert && getComputedStyle(e).display!=='none'",arg=other)


def native_and_menu(page, touch):
    for path in ("ceosuite/compare-plans.html", "ceosuite/blog/accounting-tax-managing-regional-finances-through-one-partner-2.html"):
        page.goto(BASE + path, wait_until="domcontentloaded")
        page.keyboard.press("Escape")
        details = page.locator("main details").first
        assert details.evaluate("""async d=>{
          const s=d.querySelector('summary');
          const initial=d.open, before=d.offsetHeight;
          s.click();const a=d.getAnimations().find(a=>a.effect.getKeyframes().some(k=>"height" in k));a.pause();a.currentTime=140;
          const mid=d.offsetHeight;a.finish();await new Promise(requestAnimationFrame);
          const after=d.offsetHeight;s.click();d.getAnimations().find(a=>a.effect.getKeyframes().some(k=>"height" in k)).finish();await new Promise(requestAnimationFrame);
          return Math.min(before,after)<mid && mid<Math.max(before,after) && d.open===initial && d.offsetHeight===before;
        }"""), path
    if not touch:
        return
    page.goto(BASE + "ceosuite/locations.html",wait_until="domcontentloaded")
    page.keyboard.press("Escape")
    checkbox = page.locator(".js-compare-checkbox").first
    page.locator('label[for="'+checkbox.get_attribute("id")+'"]').tap()
    bar = page.locator(".js-compare-mobile")
    toggle = bar.get_by_role("button",name="Selected locations")
    toggle.tap()
    expect(toggle).to_have_attribute("aria-expanded","true")
    expect(bar.locator(".js-compare-filled:visible").first).to_be_visible()
    bar.locator(".disclosure-track").evaluate("t=>Promise.all(t.getAnimations().map(a=>a.finished))")
    toggle.tap()
    expect(toggle).to_have_attribute("aria-expanded","false")
    expect(bar.locator(".disclosure-track")).to_be_hidden()
    for brand in ("ceosuite", "workwise"):
        page.goto(BASE + brand + "/", wait_until="domcontentloaded")
        page.keyboard.press("Escape")
        page.locator(".header-menu-btn:visible").tap()
        button = page.locator(".mobile-menu.active .brand-menu-toggle:visible").first
        panel = page.locator("#" + button.get_attribute("aria-controls"))
        page.wait_for_timeout(350)
        button.tap()
        expect(button).to_have_attribute("aria-expanded","true")
        assert panel.evaluate("""async e=>{const a=e.getAnimations()[0];a.pause();a.currentTime=140;
          const mid=e.offsetHeight;a.finish();await new Promise(requestAnimationFrame);
          return mid>0 && mid<e.offsetHeight && e.clientHeight===e.scrollHeight;}""")
        button.tap()
        page.wait_for_function("e=>e.clientHeight===0 && e.inert",arg=panel.element_handle())


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        for width, touch in ((1440,False),(390,True)):
            page = browser.new_page(viewport={"width":width,"height":850},has_touch=touch,is_mobile=touch)
            page.route(re.compile("^https://"),lambda route:route.abort())
            page.set_default_timeout(8000)
            inventory(page)
            page.emulate_media(reduced_motion="no-preference")
            for path, selector in (
                ("ceosuite/frequently-asked-questions.html",".faq-tab-content.active .faq-content"),
                ("ceosuite/careers.html",".position-list"),
                ("ceosuite/location/centennial-tower.html",".available-service-button-collpase"),
                ("workwise/faqs.html",".faq-tab-content.active .faq-content"),
                ("workwise/index.html",".faq-tab-content.active .faq-content"),
            ):
                check_motion(page,path,selector,touch)
            native_and_menu(page,touch)
            print(f"{width}px opening, reversal, closing and trigger position passed",flush=True)
            page.close()
        browser.close()
