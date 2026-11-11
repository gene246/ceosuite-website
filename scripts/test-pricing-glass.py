"""Check rendered glass, legibility and card geometry against root Live Server."""
import io
import os
from PIL import Image, ImageChops, ImageStat
from playwright.sync_api import sync_playwright

os.environ['PW_TEST_SCREENSHOT_NO_FONTS_READY'] = '1'
with sync_playwright() as p:
    browser = p.chromium.launch()
    for width in [1920, 1440, 390, 320]:
        page = browser.new_page(viewport={'width':width,'height':1000}, reduced_motion='reduce')
        page.goto('http://127.0.0.1:5500/ceosuite/', wait_until='domcontentloaded')
        cards = page.locator('.ceo-premium-workspace a.group')
        card = cards.first
        card.scroll_into_view_if_needed()
        page.wait_for_timeout(650)
        heights = cards.evaluate_all('es=>es.map(e=>e.offsetHeight)')
        assert len(set(heights)) == 1
        assert card.locator('h6').evaluate('e=>getComputedStyle(e).color') == 'rgb(255, 255, 255)'
        assert card.locator('.workspace-audience').evaluate('e=>getComputedStyle(e).color') == 'rgb(241, 242, 244)'
        assert card.evaluate('e=>getComputedStyle(e).backdropFilter').startswith('blur(12px)')
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        if width == 1440:
            # Real star backdrop must visibly blur, not just report a CSS property.
            before = Image.open(io.BytesIO(card.screenshot())).convert('RGB')
            override = page.add_style_tag(content='.ceo-premium-workspace a.group{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}')
            after = Image.open(io.BytesIO(card.screenshot())).convert('RGB')
            assert sum(ImageStat.Stat(ImageChops.difference(before,after)).mean) > .1
            override.evaluate('e=>e.remove()')
            card.hover()
            assert card.locator('h6').evaluate('e=>getComputedStyle(e).color') == 'rgb(255, 255, 255)'
            assert card.locator('.workspace-price').evaluate('e=>getComputedStyle(e).getPropertyValue("--brand").trim()') == '#ff7283'
        print('PASS',width,'rendered glass, text contrast, equal heights and bounds',flush=True)
        page.close()
    browser.close()
