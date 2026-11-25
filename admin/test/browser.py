"""Browser acceptance for the editor and a staff-only draft preview."""
import json
import os
from playwright.sync_api import sync_playwright, expect

origin = os.environ["CMS_BROWSER_ORIGIN"]
cookie_name, cookie_value = os.environ["CMS_BROWSER_COOKIE"].split("=", 1)
inputs = json.loads(os.environ["CMS_BROWSER_EXPECTED"])

with sync_playwright() as pw:
    browser = pw.chromium.launch()
    editor = browser.new_page()
    editor.goto(origin + "/admin/")
    expect(editor.get_by_role("heading", name="Staff sign in")).to_be_visible()
    editor.get_by_label("Email").fill("ceosuite@test.invalid")
    editor.get_by_label("Password").fill(os.environ["CMS_BROWSER_PASSWORD"])
    editor.get_by_role("button", name="Sign in").click()
    expect(editor.get_by_role("button", name="Countries & Markets")).to_be_visible()
    editor.get_by_role("button", name="Office Buildings").click()
    editor.get_by_label("Record").select_option("fixture-office")
    expect(editor.get_by_label("Complete address")).to_have_value("1 Test Street, Auckland")
    wise_editor = browser.new_page()
    wise_editor.goto(origin + "/admin/")
    wise_editor.get_by_label("Email").fill("workwise@test.invalid")
    wise_editor.get_by_label("Password").fill(os.environ["CMS_BROWSER_PASSWORD"])
    wise_editor.get_by_role("button", name="Sign in").click()
    expect(wise_editor.get_by_role("button", name="Office Buildings")).to_be_visible()
    expect(wise_editor.get_by_role("button", name="Countries & Markets")).to_have_count(0)

    context = browser.new_context(reduced_motion="reduce")
    context.add_cookies([{"name": cookie_name, "value": cookie_value, "url": origin}])
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    context.route("https://**/*", lambda route: route.abort())

    def open_path(path):
        assert page.goto(origin + path, wait_until="domcontentloaded").status == 200
        page.evaluate("""() => {
          for (const intro of document.querySelectorAll('.workspace-intro button,.ww-intro button')) intro.click();
        }""")

    open_path("/en-nz/location/fixture-office/")
    expect(page.locator("main h1")).to_have_text("Auckland workspace")
    expect(page.locator("main")).to_contain_text("1 Test Street, Auckland")
    expect(page.locator("main iframe")).to_have_attribute("src", "https://maps.google.com/maps?q=-36.85,174.76&z=16&output=embed")
    assert "only-hong-kong" not in page.content()

    open_path("/workwise/en-hk/location/only-hong-kong/")
    expect(page.locator("main h1")).to_have_text("Hong Kong Fixture")
    assert "fixture-office" not in page.content()
    open_path("/workwise/zh-hk/location/only-hong-kong/")
    expect(page.locator("main")).to_contain_text("香港測試辦公室")
    assert page.goto(origin + "/workwise/en-sg/location/only-hong-kong/", wait_until="domcontentloaded").status == 404

    open_path("/en-sg/location-listing/?ceo_loc=auckland")
    expect(page.locator(".js-location-results h6").get_by_text("Fixture Office")).to_be_visible()
    expect(page.locator(".js-location-results")).to_contain_text("1 Test Street, Auckland")
    open_path("/workwise/en-hk/location-work-wise/")
    expect(page.locator("[data-directory-row]").get_by_text("Hong Kong Fixture")).to_be_visible()

    open_path("/en-sg/contact-us/")
    expect(page.locator("#guided-enquiry")).to_be_attached()
    assert page.locator('select[data-fill="locations"] option[value="Fixture Office"]').count()
    assert not page.locator('select[data-fill="locations"] option[value="Hong Kong Fixture"]').count()
    assert page.evaluate('window.CMSContactFor({location:"Fixture Office"}).email') == "nz@test.invalid"
    assert page.evaluate("""async () => {
      await window.Contact.ready;
      return window.Contact.urlFor('email','general',{location:'Fixture Office'});
    }""").startswith("mailto:nz@test.invalid?")
    expect(page.locator("footer a[href='https://www.instagram.com/cms-test/']").first).to_be_attached()

    for locale, copy in [("en-sg", inputs["english"]), ("zh-sg", inputs["chinese"])]:
        open_path("/" + locale + "/")
        expect(page.locator("#home-title[data-cms-copy]")).to_contain_text(copy)
        expect(page.locator("#regional-region a[data-locale='en-nz']")).to_contain_text("New Zealand")
        expect(page.locator("footer").get_by_text("New Zealand", exact=True).first).to_be_attached()
        globe = page.locator(".office-atlas").first
        pin = globe.get_by_role("button", name="Singapore Offices")
        expect(pin.locator("img")).to_have_attribute("src", origin + inputs["photo"])
        pin.evaluate("(el) => el.click()")
        building = globe.get_by_role("button", name="Centennial Tower", exact=True)
        expect(building).to_be_attached()
        building.evaluate("(el) => el.click()")
        expect(globe.locator(".atlas-building-popup img")).to_have_attribute("src", origin + inputs["photo"])
    print("CMS browser passed: sign-in, office forms, market destinations, both brands, selectors, contact and both Singapore globe states.")
    assert not errors, errors
    browser.close()
