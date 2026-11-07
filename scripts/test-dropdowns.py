"""Exercise the shared pickers against both brands on project-root Live Server."""
from pathlib import Path
import re
import sys

from playwright.sync_api import expect, sync_playwright

BASE = (sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:5500").rstrip("/") + "/"
ROOT = Path(__file__).resolve().parents[1]


def check_pages(page):
    pages = fields = filters = 0
    for brand in ("ceosuite", "workwise"):
        for path in sorted((ROOT / brand).rglob("*.html")):
            if "partials" in path.parts:
                continue
            response = page.goto(BASE + path.relative_to(ROOT).as_posix(), wait_until="domcontentloaded")
            assert response.ok, path
            counts = page.evaluate("""() => {
              for (const field of document.querySelectorAll('select')) {
                const trigger=field.parentElement;
                if (!trigger.matches('.workspace-picker[role="combobox"]') ||
                    !trigger.getAttribute('aria-label') || getComputedStyle(field).appearance!=='none') {
                  throw Error('Unstyled or unnamed select on '+location.pathname);
                }
              }
              return [document.querySelectorAll('select').length,document.querySelectorAll('.custom-dropdown').length];
            }""")
            pages += 1
            fields += counts[0]
            filters += counts[1]
    print(f"{pages} pages, {fields} select fields and {filters} recovered filters checked",flush=True)


def below(page, trigger, menu):
    expect(menu).to_be_visible()
    anchor, panel = trigger.bounding_box(), menu.bounding_box()
    assert panel["y"] >= anchor["y"] + anchor["height"] - 1, (anchor,panel)
    assert 35 < panel["height"] <= page.viewport_size["height"] - panel["y"] + 1, panel
    assert panel["x"] >= -1 and panel["x"]+panel["width"] <= page.viewport_size["width"]+1, panel


def choices(page,touch):
    def click(locator):
        locator.tap() if touch else locator.click()

    page.goto(BASE+"ceosuite/")
    popup = page.locator("#workspace-options")
    finder = page.locator(".concept-finder")
    city, space = finder.get_by_role("combobox").all()
    for trigger in (city,space):
        # Reproduce the case where Windows previously flipped one list upward.
        trigger.evaluate("e=>scrollTo({top:scrollY+e.getBoundingClientRect().bottom-innerHeight+18,behavior:'instant'})")
        click(trigger)
        below(page,trigger,popup)
        page.wait_for_function("""el=>Math.abs(document.querySelector('#workspace-options').getBoundingClientRect().top
          - el.getBoundingClientRect().bottom - 4) < 1""",arg=trigger.element_handle())
        assert page.evaluate("document.activeElement.matches('.workspace-picker')")
        trigger.press("Escape")
        expect(popup).to_be_hidden()
    city.press("Enter")
    city.press("h")
    city.press("Enter")
    expect(finder.locator("[name=ceo_loc]")).to_have_value("hong-kong")
    click(space)
    option = popup.get_by_role("option").nth(1)
    label = option.inner_text()
    click(option)
    assert finder.locator("[name=ceo_svc]").evaluate("s=>s.selectedOptions[0].label") == label
    click(city)
    city.press("Tab")
    expect(popup).to_be_hidden()

    page.goto(BASE+"ceosuite/locations.html")
    wrapper = page.locator(".custom-dropdown.is-searchable").first
    click(wrapper.locator(".selected-text"))
    below(page,wrapper,wrapper.locator(".custom-dropdown-option"))
    wrapper.locator(".custom-dropdown-search").fill("Singapore")
    expect(wrapper.locator("li:visible").filter(has_text="Singapore").first).to_be_visible()

    page.goto(BASE+"ceosuite/contact-us.html")
    country = page.locator(".iti__selected-country:visible").first
    click(country)
    menu = page.locator(".iti__dropdown-content:visible").first
    below(page,country,menu)
    menu.locator(".iti__search-input").fill("Singapore")
    row = menu.locator('li[data-country-code="sg"]:visible')
    click(row)
    expect(menu).to_be_hidden()

    page.goto(BASE+"workwise/book-a-tour.html")
    trigger = page.locator("main .workspace-picker:has(select[name=time])")
    click(trigger)
    below(page,trigger,popup)
    click(popup.get_by_role("option",name="10:30 AM",exact=True))
    assert trigger.evaluate("e=>new FormData(e.closest('form')).get('time')") == "10:30 AM"


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        for width,touch in ((1440,False),(390,True)):
            context = browser.new_context(viewport={"width":width,"height":820},is_mobile=touch,has_touch=touch,
                                          reduced_motion="reduce")
            context.route(re.compile("^https://"),lambda route:route.abort())
            page = context.new_page()
            page.set_default_timeout(10000)
            check_pages(page)
            choices(page,touch)
            print(f"{width}px downward placement, search, keyboard, selection and form values passed",flush=True)
            context.close()
        browser.close()
