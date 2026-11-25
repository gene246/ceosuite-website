"""Verify idle motion, user cooldown and sequential globe previews on the local site."""
import os
from playwright.sync_api import expect, sync_playwright

BASE = os.environ.get('TEST_BASE_URL', 'http://127.0.0.1:5500').rstrip('/')
with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={'width': 390, 'height': 844}, has_touch=True)
    page.goto(BASE + '/en-sg/')
    stories = page.locator('.perspective-stories')
    stories.scroll_into_view_if_needed()
    counter = stories.get_by_role('status')
    expect(counter).not_to_have_text(counter.inner_text(), timeout=9000)
    stories.get_by_label('Next testimonial').tap()
    selected = counter.inner_text()
    page.wait_for_timeout(2200)
    expect(counter).to_have_text(selected)
    expect(counter).not_to_have_text(selected, timeout=5500)

    globe = page.locator('.atlas-map')
    globe.evaluate('e => e.scrollIntoView({block:"center", behavior:"instant"})')
    preview = globe.locator('.atlas-preview')
    expect(preview.locator('.atlas-tooltip')).to_be_visible(timeout=12000)
    label = preview.get_attribute('aria-label')
    yaw = globe.get_attribute('data-yaw')
    expect(globe.locator('.atlas-preview').filter(has_not_text=preview.locator('strong').inner_text())
           .locator('.atlas-tooltip')).to_be_visible(timeout=10000)
    assert preview.get_attribute('aria-label') != label
    assert globe.get_attribute('data-yaw') != yaw

    page.emulate_media(reduced_motion='reduce')
    expect(preview.locator('.atlas-tooltip')).to_be_hidden()
    globe.locator('.atlas-pin:not([hidden])').first.focus()
    expect(globe.locator('.inspected .atlas-tooltip')).to_be_visible()
    browser.close()
    print('PASS carousel cooldown, globe sequence, reduced motion and manual focus')
