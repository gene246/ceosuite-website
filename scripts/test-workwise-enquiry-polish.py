"""Verify Work Wise time selection and review actions without sending messages."""
from playwright.sync_api import sync_playwright, expect

BASE = "http://127.0.0.1:5500"

with sync_playwright() as pw:
    browser = pw.chromium.launch()
    for width in (1440, 390, 320):
        page = browser.new_page(viewport={"width": width, "height": 900}, reduced_motion="reduce", timezone_id="America/New_York")
        # Keep the expected winter UTC offset independent of the test run date.
        page.add_init_script("""const OriginalDate=Date; window.Date=class extends OriginalDate {
          constructor(...args){super(...(args.length?args:['2027-01-18T04:00:00Z']));}
          static now(){return OriginalDate.parse('2027-01-18T04:00:00Z');}
        };""")
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(BASE + "/workwise/en-hk/get-in-touch/?type=tour")
        flow = page.locator(".enquiry-flow")
        expect(flow).to_be_visible()
        for _ in range(12):
            step = flow.get_attribute("data-step")
            if step == "time":
                break
            if flow.locator(".ef-calendar").count():
                flow.locator(".ef-day:not(:disabled)").first.click()
            elif flow.locator(".ef-choice:not(:disabled)").count():
                flow.locator(".ef-choice:not(:disabled)").first.click()
            else:
                flow.locator(".ef-footer .ef-primary").click()
        expect(flow.locator(".ef-time-select")).to_be_visible()
        expect(flow.locator(".ef-clock-dial")).to_have_count(0)
        flow.get_by_role("button", name="Afternoon", exact=True).click()
        expect(flow.locator(".ef-clock-value")).to_have_text("03:00 PM")
        flow.locator('.ef-time-controls select[aria-label$="minute"]').select_option("30")
        expect(flow.locator(".ef-clock-value")).to_have_text("03:30 PM")
        flow.locator('[data-zone="local"]').click()
        expect(flow.locator(".ef-clock-value")).to_have_text("02:30 AM")
        flow.locator('[data-zone="office"]').click()
        expect(flow.locator(".ef-clock-value")).to_have_text("03:30 PM")
        flow.locator(".ef-footer .ef-primary").click()
        flow.locator('input[name="name"]').fill("Test Visitor")
        flow.locator(".ef-footer .ef-primary").click()
        expect(flow).to_have_attribute("data-step", "review")
        expect(flow.locator(".ef-send button")).to_have_count(2)
        assert "Copy formatted" not in flow.inner_text()
        assert "Original Online" not in flow.inner_text()
        assert "For bold details" not in flow.inner_text()
        expect(flow.locator(".ef-review")).to_contain_text("15:30")
        page.evaluate("() => {window.captured=[]; Contact.send=async (channel,template,values)=>{captured.push({channel,values,url:Contact.urlFor(channel,template,values)});return true;};}")
        flow.get_by_role("button", name="Open WhatsApp", exact=True).click()
        flow.get_by_role("button", name="Open Email", exact=True).click()
        sent = page.evaluate("captured")
        assert len(sent) == 2 and all(item["values"]["time"] == "15:30" for item in sent)
        assert sent[0]["url"].startswith("https://wa.me/") and sent[1]["url"].startswith("mailto:")
        assert page.locator(".workspace-whatsapp img").evaluate("img=>img.complete&&img.naturalWidth>0")
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        if width == 1440:
            assert page.locator(".ww-nav>.ww-button").evaluate("el=>el.getBoundingClientRect().left>innerWidth*.65&&el.getBoundingClientRect().height<=50")
        assert not errors, errors
        print(f"PASS Work Wise {width}px: clock, time zones, review, icon and navigation", flush=True)
        page.close()
    # End times must remain later than the selected booking start time.
    page = browser.new_page()
    page.goto(BASE + "/workwise/get-in-touch.html")
    result = page.evaluate("""async () => {
      const {mountClock}=await import('/shared/js/enquiry-clock.js');
      const host=document.createElement('div');document.body.append(host);
      let selected;
      mountClock(host,{label:'End time',min:'00:00',max:'23:30',after:'22:30',emitInitial:true,
        allowFlexible:false,officeZone:'Asia/Hong_Kong',date:'2026-12-01',onChange:value=>selected=value});
      const result={selected,hours:[...host.querySelectorAll('select[aria-label$="hour"] option')].map(o=>o.textContent),
        flexible:host.querySelector('.ef-time-flexible').hidden};
      host.remove();return result;
    }""")
    assert result["selected"] == "23:00" and result["hours"] == ["--", "11"] and result["flexible"]
    print("PASS booking end-time boundaries")
    browser.close()
