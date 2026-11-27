"""Browser acceptance for the editor and a staff-only draft preview."""
import json
import os
import re
from playwright.sync_api import sync_playwright, expect

origin = os.environ["CMS_BROWSER_ORIGIN"]
cookie_name, cookie_value = os.environ["CMS_BROWSER_COOKIE"].split("=", 1)
inputs = json.loads(os.environ["CMS_BROWSER_EXPECTED"])

with sync_playwright() as pw:
    browser = pw.chromium.launch()
    errors = []

    def sign_in(email, viewport):
        page = browser.new_page(viewport=viewport, reduced_motion="reduce")
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.context.route("https://**/*", lambda route: route.abort())
        page.goto(origin + "/admin/")
        expect(page.get_by_role("heading", name="Staff sign in")).to_be_visible()
        assert page.locator("html").evaluate("el => getComputedStyle(el).getPropertyValue('--accent').trim()") == "#772b35"
        expect(page.get_by_label("Password")).not_to_be_visible()
        page.get_by_role("button", name="Privacy Statement", exact=True).click()
        expect(page.get_by_role("dialog")).to_contain_text("necessary session cookie")
        page.get_by_role("dialog").get_by_role("button", name="Close", exact=True).click()
        page.get_by_role("button", name="Terms & Conditions", exact=True).click()
        expect(page.get_by_role("dialog")).to_contain_text("assigned permissions")
        page.get_by_role("dialog").get_by_role("button", name="Close", exact=True).click()
        page.get_by_label("Email").fill(email)
        page.get_by_role("button", name="Continue", exact=True).click()
        page.get_by_role("button", name="Back", exact=True).click()
        expect(page.get_by_label("Email")).to_have_value(email)
        page.get_by_role("button", name="Continue", exact=True).click()
        page.get_by_label("Password").fill(os.environ["CMS_BROWSER_PASSWORD"])
        page.get_by_role("button", name="Sign in").click()
        expect(page.get_by_role("navigation", name="Content categories")).to_be_visible()
        return page

    def no_overflow(page):
        assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 1")

    editor = sign_in("ceosuite@test.invalid", {"width": 1366, "height": 900})
    expect(editor.locator("#staff-role")).to_have_text("Super")
    expect(editor.locator("html")).to_have_attribute("data-brand", "ceosuite")
    assert editor.locator("#content label .field-label").first.evaluate("el => getComputedStyle(el).textTransform") == "uppercase"
    assert editor.locator("#content select").first.evaluate("el => getComputedStyle(el).textTransform") == "none"
    expect(editor.get_by_role("button", name="Countries & Markets")).to_be_visible()
    no_overflow(editor)
    assert editor.locator("#content").evaluate("el => getComputedStyle(el).overflowY") == "visible"
    assert editor.locator("body").evaluate("el => getComputedStyle(el).overflowY") != "hidden"
    dialog = editor.get_by_role("dialog")
    editor.get_by_role("button", name="Request GitHub review").click()
    expect(dialog).to_contain_text(inputs["english"])
    dialog.get_by_role("button", name="Continue").click()
    expect(dialog.locator("#dialog-title")).to_have_text("Request GitHub review?")
    dialog.get_by_role("button", name="Request review").click()
    expect(editor.get_by_role("link", name="Open pull request")).to_have_attribute("href", "https://github.com/example/site/pull/1")
    expect(editor.locator("#editor")).to_have_js_property("inert", False)
    expect(editor.get_by_label("Language edition")).to_have_value("en-sg")
    heading = editor.locator(f'#content [name="{inputs["heading"]}"]')
    try:
        expect(heading).to_be_attached()
    except AssertionError as error:
        fields = editor.locator("#content [name]").evaluate_all("els => els.slice(0, 10).map(el => [el.name, el.value])")
        raise AssertionError(f"{error}\n{editor.locator('#message').text_content()}\n{fields}\n{errors}") from error
    heading.evaluate("el => { el.closest('details').open = true; }")
    new_copy = "Preview before saving in Chromium"
    heading.fill(new_copy)
    record = editor.get_by_label("Record")
    another = record.locator("option:not([value='index.html'])").first.get_attribute("value")
    record.select_option(another)
    expect(dialog.locator("#dialog-title")).to_have_text("Discard unsaved changes?")
    dialog.get_by_role("button", name="Cancel").click()
    expect(heading).to_have_value(new_copy)
    expect(record).to_have_value("index.html")
    pushes = []
    editor.on("request", lambda request: pushes.append(request) if request.method == "PUT" else None)
    editor.get_by_role("button", name="Preview", exact=True).click()
    expect(dialog.locator("#dialog-title")).to_have_text("Preview unsaved changes")
    expect(dialog.frame_locator("iframe").locator("#home-title[data-cms-copy]")).to_contain_text(new_copy)
    with editor.expect_popup() as new_tab:
        dialog.get_by_role("link", name="Open in new tab").click()
    preview = new_tab.value
    expect(preview.locator("#home-title[data-cms-copy]")).to_contain_text(new_copy)
    preview.close()
    dialog.get_by_role("button", name="Close").click()
    assert not pushes
    for attempt in range(3):
        editor.get_by_role("button", name="Review changes", exact=True).click()
        expect(dialog.locator("#dialog-title")).to_have_text("Review changes")
        expect(dialog.locator(".diff-before")).to_contain_text(inputs["english"])
        expect(dialog.locator(".diff-after")).to_contain_text(new_copy)
        if attempt == 0:
            editor.keyboard.press("Escape")
            expect(dialog).not_to_be_visible()
            assert not pushes
            continue
        dialog.get_by_role("button", name="Continue").click()
        expect(dialog.locator("#dialog-title")).to_have_text("Push changes to GitHub?")
        if attempt == 1:
            dialog.get_by_role("button", name="Cancel").click()
            expect(dialog).not_to_be_visible()
            assert not pushes
            continue
        dialog.get_by_role("button", name="Push draft").click()
    expect(editor.get_by_text("Draft pushed to GitHub.")).to_be_visible()
    assert len(pushes) == 1
    expect(heading).to_have_value(new_copy)
    editor.get_by_role("button", name="Version history").click()
    expect(editor.get_by_role("heading", name="Saved drafts")).to_be_visible()
    expect(editor.locator(".version-list time").first).to_have_attribute("datetime", re.compile(r"^2026-"))
    latest_home_edits = editor.locator(".version-list li").filter(has_text="Pages · Home")
    latest_home_edits.nth(1).get_by_role("button", name="Compare").click()
    expect(dialog).to_contain_text(inputs["english"])
    dialog.get_by_role("button", name="Close").click()
    latest_home_edits.nth(1).get_by_role("button", name="Remove").click()
    expect(dialog.locator("#dialog-title")).to_have_text("Remove this version from the list?")
    dialog.get_by_role("button", name="Cancel").click()
    expect(latest_home_edits).to_have_count(2)
    latest_home_edits.nth(1).get_by_role("button", name="Restore").click()
    expect(dialog.locator("#dialog-title")).to_have_text("Review version to restore")
    dialog.get_by_role("button", name="Continue").click()
    expect(dialog.locator("#dialog-title")).to_have_text("Restore this version to the draft?")
    dialog.get_by_role("button", name="Restore version").click()
    expect(editor.get_by_text("Version restored to the draft.")).to_be_visible()
    editor.get_by_role("button", name="Pages", exact=True).click()
    expect(heading).to_have_value(inputs["english"])
    editor.get_by_role("button", name="Office Buildings").click()
    editor.get_by_label("Record").select_option("fixture-office")
    expect(editor.get_by_label("Complete address")).to_have_value("1 Test Street, Auckland")
    wise_editor = sign_in("workwise@test.invalid", {"width": 390, "height": 844})
    expect(wise_editor.locator("#staff-role")).to_have_text("SEO")
    expect(wise_editor.get_by_role("button", name="Office Buildings")).to_be_visible()
    expect(wise_editor.get_by_role("button", name="Countries & Markets")).to_have_count(0)
    wise_editor.get_by_role("button", name="Office Buildings").click()
    wise_editor.get_by_label("Record").select_option("only-hong-kong")
    expect(wise_editor.get_by_label("Complete address")).to_have_value("1 Test Street, Hong Kong")
    wise_editor.get_by_text("Content for each language").click()
    wise_editor.get_by_label("Language edition").select_option("zh-hk")
    expect(wise_editor.get_by_label("Office title in this edition")).to_have_value("香港測試辦公室")
    no_overflow(wise_editor)
    viewer = sign_in("viewer@test.invalid", {"width": 360, "height": 800})
    expect(viewer.locator("#staff-role")).to_have_text("Viewer · Read only")
    expect(viewer.get_by_role("button", name="Request GitHub review")).to_have_count(0)
    expect(viewer.locator(f'#content [name="{inputs["heading"]}"]')).to_have_js_property("readOnly", True)
    viewer.get_by_role("button", name="View changes").click()
    expect(viewer.get_by_role("dialog")).to_contain_text(inputs["english"])
    assert viewer.get_by_role("dialog").evaluate("el => el.getBoundingClientRect().width <= window.innerWidth")
    assert viewer.get_by_role("dialog").locator(".diff-columns").first.evaluate("el => getComputedStyle(el).gridTemplateColumns.split(' ').length === 1")
    viewer.get_by_role("dialog").get_by_role("button", name="Close").click()
    viewer.get_by_role("button", name="Version history").click()
    expect(viewer.get_by_role("button", name="Compare").first).to_be_visible()
    expect(viewer.get_by_role("button", name="Restore", exact=True)).to_have_count(0)
    viewer.get_by_label("Brand").select_option("workwise")
    expect(viewer.locator("html")).to_have_attribute("data-brand", "workwise")
    assert viewer.locator("html").evaluate("el => getComputedStyle(el).getPropertyValue('--accent').trim()") == "#175cd3"
    expect(viewer.get_by_role("button", name="Office Buildings")).to_be_visible()
    no_overflow(viewer)

    context = browser.new_context(reduced_motion="reduce")
    context.add_cookies([{"name": cookie_name, "value": cookie_value, "url": origin}])
    page = context.new_page()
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
    print("CMS browser passed: three roles, mobile navigation, unsaved preview, diff, canceled and confirmed pushes, history, both brands and public preview routes.")
    assert not errors, errors
    browser.close()
