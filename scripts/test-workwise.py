"""Exercise the Work Wise content and booking journeys on project-root Live Server."""
import re
from datetime import date, timedelta
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

BASE = "http://127.0.0.1:5500/workwise/"
ROOT = Path(__file__).resolve().parents[1] / "workwise"


def booking(page):
    page.goto(BASE + "product-category/uncategorized-en-hk.html?orderby=date")
    products = page.locator("main ul.products .woocommerce-loop-product__title")
    for key, first in (("date","Meeting Room"), ("popularity","Private Office"), ("rating","Private Office"),
                       ("price","Coworking Zone"), ("price-desc","Meeting Room"), ("menu_order","Coworking Zone")):
        label = page.locator(f'select.orderby option[value="{key}"]').inner_text()
        page.get_by_role("combobox",name="Shop order").click()
        page.get_by_role("option",name=label,exact=True).click()
        expect(products.first).to_have_text(first)
    search = page.locator("main .wp-block-search input[name=s]")
    search.fill("coworking")
    search.press("Enter")
    expect(page.locator(".brand-search-results a").first).to_be_visible()
    page.goto(BASE + "product/coworking-zone.html")
    page.locator(".workwise-shop-actions a").first.click()
    expect(page.locator("#coworking-zone")).to_be_checked()
    expect(page.locator("[data-hosted-booking]")).to_have_attribute("href", re.compile("booking_space=coworking-zone$"))
    page.locator("label[for=loc-nan-fung-tower]").click()
    page.locator("#booking-step1 .booking-step-next-btn").click()
    step = page.locator("#booking-step2")
    day = date.today() + timedelta(days=35)
    step.locator("[name=date]").fill(day.isoformat())
    step.get_by_role("button", name="Add another date").click()
    step.locator("[data-extra-dates] input").fill((day + timedelta(days=1)).isoformat())
    step.locator("[name=time]").fill("09:00")
    step.locator("[name=endTime]").fill("08:00")
    step.locator("[data-wizard-next]").click()
    expect(step).to_be_visible()
    step.locator("[name=endTime]").fill("11:00")
    step.locator("[data-wizard-next]").click()
    expect(page.locator("#booking-step3")).to_be_visible()
    expect(page.locator("#booking-estimate")).to_have_text("HKD 156")
    form = page.locator('#booking-step3 form')
    expect(form.locator("[name=dates]")).to_have_value(day.isoformat()+", "+(day+timedelta(days=1)).isoformat())
    expect(form.locator("[name=timeRange]")).to_have_value("09:00 – 11:00")
    message = form.evaluate("f=>Contact.buildMessage('booking',Object.fromEntries(new FormData(f))).body")
    assert "HKD 156" in message and day.isoformat() in message and "Nan Fung Tower" in message
    page.locator("#booking-step3 [data-wizard-back]").click()
    for duration, estimate in (("Weekly", "HKD 1,560"), ("Monthly", "HKD 6,864"), ("Full Day", "HKD 624")):
        step.locator("[name=duration]").select_option(duration)
        expect(page.locator("#booking-estimate")).to_have_text(estimate)
        expect(step.locator("[name=time]")).to_be_hidden()
    step.get_by_role("button", name="Remove date").click()
    expect(page.locator("#booking-estimate")).to_have_text("HKD 312")


def enquiries_and_faq(page):
    page.goto(BASE + "virtual-office.html")
    page.locator('main a[href*="space=virtual-office"]').first.click()
    expect(page.locator('[name=interest]')).to_have_value("Virtual Office")
    page.locator('[name=interest]').select_option("Dedicated Desk")
    assert page.locator('main input[name=email]').evaluate("e=>e.required")
    for slug, tower in (("nan-fung-tower","Nan Fung Tower"), ("work-wise-hong-kong-2","Chinachem Tower")):
        page.goto(BASE + "location/" + slug + ".html")
        page.locator('main a[href*="book-a-tour.html?location="]').first.click()
        expect(page.locator("main [name=location]")).to_have_value(tower)
        page.locator("main [name=time]").select_option("10:30 AM")
        assert page.locator("main [name=date]").evaluate("e=>e.required")
    page.goto(BASE + "faqs.html")
    question = page.locator('.faq-question[aria-expanded=false]:visible').first
    answer_id = question.get_attribute("aria-controls")
    question.press("Enter")
    expect(page.locator("#"+answer_id)).to_be_visible()
    expect(page.locator(f'[aria-controls="{answer_id}"]')).to_have_attribute("aria-expanded","true")


if __name__ == "__main__":
    files = sorted(p for p in ROOT.rglob("*.html") if "partials" not in p.parts)
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        for width, touch in ((1440,False), (390,True)):
            ctx = browser.new_context(viewport={"width":width,"height":850}, is_mobile=touch,
                                      has_touch=touch, reduced_motion="reduce")
            ctx.route(re.compile("^https://"),lambda route: route.abort())
            page = ctx.new_page()
            errors = []
            page.on("pageerror",lambda error: errors.append(str(error)))
            page.on("response",lambda r: errors.append(f"{r.status} {r.url}") if r.url.startswith("http://127.0.0.1:5500/") and r.status>=400 else None)
            for path in files:
                response = page.goto(BASE + path.relative_to(ROOT).as_posix())
                assert response.status == 200, path
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+1"), path
            booking(page)
            enquiries_and_faq(page)
            assert not errors, errors
            print(f"{width}px: {len(files)} routes, booking estimates, enquiries and FAQ passed",flush=True)
            ctx.close()
        browser.close()
