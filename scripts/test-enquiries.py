"""Check real enquiry buttons on Live Server. Capture outgoing drafts without delivery."""
import re
from datetime import date, timedelta
from urllib.parse import parse_qs, urlsplit

from playwright.sync_api import expect, sync_playwright

BASE = "http://127.0.0.1:5500/"
CONTACTS = {
    "ceosuite": ("6591829667", "sales@sg.ceosuite.com", "CEO SUITE"),
    "workwise": ("85267953268", "sales@hk.ceosuite.com", "Work Wise"),
}
FORMS = [
    ("ceosuite/contact-us.html", "contact", "Enquiry - {interest}"),
    ("ceosuite/partner-page.html", "partner", "Partnership enquiry - {property}"),
    ("ceosuite/book-a-meeting-room.html", "meetingRoom", "Meeting room booking - {location}"),
    ("ceosuite/service-booking.html", "serviceBooking", "{service} booking - {location}"),
    ("ceosuite/contact-us.html?type=tour#enquiry", "tourRequest", "Tour request - {location}"),
    ("workwise/get-in-touch.html", "contact", "Enquiry - {interest}"),
    ("workwise/property-owner.html", "partner", "Partnership enquiry - {property}"),
    ("workwise/get-in-touch.html?type=tour#enquiry", "tour", "Tour request - {location}"),
    ("workwise/booking.html", "booking", "{space} booking request"),
]
DAY = (date.today() + timedelta(days=30)).isoformat()


def fill_form(form):
    expect(form).to_be_visible()
    fields = form.locator("input[name]:visible,select[name]:visible,textarea[name]:visible")
    values = {}
    for el in fields.all():
        name = el.get_attribute("name")
        kind = el.evaluate("e=>e.type")
        if kind == "select-one":
            options = [o for o in el.locator("option").all() if o.get_attribute("value") != "" and o.is_enabled()]
            selected = next((o for o in options if o.inner_text().startswith("Centennial Tower")), options[0])
            el.select_option(label=selected.inner_text())
        else:
            value = {"tel":"+6591234567", "email":"tester@example.test", "time":"10:00",
                     "number":"3", "date":DAY, "textarea":"A & B + C?\nOffice #2 — 香港"}.get(kind, "Test "+name)
            if name == "contact":
                value = "tester@example.test"
            el.fill(value)
        values[name] = el.input_value()
    return values


def check_after_brand_switch(page, touch):
    page.goto(BASE + "ceosuite/our-brands.html")
    page.locator('main a[href*="workwise/"]').first.click()
    view = page.locator('iframe[data-brand-view="workwise"]:visible')
    expect(view).to_be_visible()
    frame = view.element_handle().content_frame()
    frame.locator('.concept-actions a[href$="get-in-touch.html"]').click()
    form = frame.locator('form[data-template="contact"]')
    fill_form(form)
    form.locator('[name=interest]').select_option("")
    form.locator('[name=message]').fill("")
    email = form.locator('[data-channel=email]')
    invalid = form.evaluate("f=>Array.from(f.elements).filter(e=>e.willValidate&&!e.validity.valid).map(e=>[e.name,e.validationMessage])")
    assert not invalid, invalid
    email.tap() if touch else email.click()
    frame.wait_for_function("window.mailDrafts.length > 0", polling=50)
    mail = urlsplit(frame.evaluate("window.mailDrafts[0]"))
    draft = parse_qs(mail.query)
    assert mail.path == CONTACTS["workwise"][1]
    assert draft["subject"] == ["Enquiry"]
    assert "Interested in:" not in draft["body"][0]
    for target in frame.locator('[data-source-contact][data-contact=whatsapp]').all():
        assert urlsplit(target.get_attribute("href")).path == "/" + CONTACTS["workwise"][0]


def exercise(page, context, case, touch):
    path, template, subject = case
    phone, inbox, brand = CONTACTS[path.split("/")[0]]
    page.goto(BASE + path)
    if template in ("partner","meetingRoom","serviceBooking"):
        expect(page.locator("form[data-contact-form]")).to_have_count(0)
        page.locator('main a.enquiry-action[href*="type="]').first.click()
    if template == "booking":
        expect(page).to_have_url(re.compile(r"get-in-touch.html\?type=booking"))
        page.locator("label[for=coworking-zone]").click()
        page.locator("label[for=loc-nan-fung-tower]").click()
        page.locator("#booking-step1 .booking-step-next-btn").click()
        page.locator("#booking-step2 [name=date]").fill(DAY)
        page.locator("#booking-step2 [name=time]").fill("09:00")
        page.locator("#booking-step2 [name=endTime]").fill("11:00")
        page.locator("[data-wizard-next]").click()
    form = page.locator(f'form[data-template="{template}"]:visible').first
    expect(form).to_be_visible()
    values = fill_form(form)
    national_phone = path == "ceosuite/contact-us.html"
    if national_phone:
        form.locator('[name=phone]').fill("91234567")
        del values["phone"]
    if template == "booking":
        values.update(space="Coworking Zone",location="Nan Fung Tower",duration="Hourly",
                      dates=DAY,timeRange="09:00 – 11:00",estimate="HKD 78")
    whatsapp = form.locator('[data-channel=whatsapp]')
    email = form.locator('[data-channel=email]')
    with context.expect_page() as opened:
        whatsapp.tap() if touch else whatsapp.click()
    popup = opened.value
    popup.wait_for_url("https://wa.me/**")
    wa = urlsplit(popup.url)
    popup.close()
    assert wa.path == "/" + phone, (path, wa.path)
    body = parse_qs(wa.query)["text"][0]
    assert brand in body and "{" not in body, (path, body)
    if national_phone:
        phone_line = next(line for line in body.splitlines() if line.startswith("Phone:"))
        assert "+65" in phone_line and "91234567" in phone_line.replace(" ",""), phone_line
    for key, value in values.items():
        assert value and value in body, (path,key,value,body)
    email.tap() if touch else email.click()
    page.wait_for_function("window.mailDrafts.length === 1")
    mail = urlsplit(page.evaluate("window.mailDrafts[0]"))
    assert (mail.scheme,mail.path) == ("mailto",inbox), (path,mail.path)
    draft = parse_qs(mail.query)
    assert draft["subject"] == [subject.format(**values)], (path,draft["subject"])
    assert draft["body"][0].replace("\r\n","\n") == body, path


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        for width,touch in ((1440,False),(390,True)):
            ctx = browser.new_context(viewport={"width":width,"height":850},has_touch=touch,is_mobile=touch,
                                      reduced_motion="reduce")
            ctx.route(re.compile(r"^https?://(?!127\.0\.0\.1:5500/)"),
                      lambda r: r.fulfill(status=200,content_type="text/html",body="") if r.request.url.startswith("https://wa.me/") else r.abort())
            ctx.add_init_script("""window.mailDrafts = [];
              navigation.addEventListener('navigate', e => {
                if (e.destination.url.startsWith('mailto:')) {
                  window.mailDrafts.push(e.destination.url);
                  if (e.cancelable) e.preventDefault();
                }
              });""")
            page = ctx.new_page()
            page.set_default_timeout(6500)
            for case in FORMS:
                exercise(page,ctx,case,touch)
            check_after_brand_switch(page,touch)
            print(f"{width}px: {len(FORMS)} forms, both recipients, subjects and messages passed",flush=True)
            ctx.close()
        browser.close()
