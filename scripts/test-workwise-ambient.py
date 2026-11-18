"""Section background coverage, safe layering and animation lifecycle."""
import json, os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
BASE=os.getenv('TEST_BASE_URL','http://127.0.0.1:5500').rstrip('/')
routes=json.loads((ROOT/'shared/data/localization/routes.json').read_text(encoding='utf-8'))['workwise']
locales=json.loads((ROOT/'shared/data/localization/regions.json').read_text(encoding='utf-8'))['workwise']['locales']
pages=['index.html','private-offices.html','why-choose-us.html','locations.html','get-in-touch.html','blogs.html','faqs.html']
with sync_playwright() as p:
    browser=p.chromium.launch()
    page=browser.new_page()
    page.route('https://**/*',lambda r:r.continue_() if r.request.url.startswith(BASE+'/') else r.abort())
    for locale in locales:
        for name in pages:
            slug=routes[name]['slug']
            page.goto(f'{BASE}/workwise/{locale}/'+(slug+'/' if slug else ''),wait_until='domcontentloaded')
            page.keyboard.press('Escape')
            page.wait_for_function("document.documentElement.dataset.localeReady==='true' && document.querySelector('[data-ww-ambient]')")
            for width in [1440,390,320]:
                page.set_viewport_size({'width':width,'height':900})
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(locale,name,width)
            assert page.locator('form .ww-ambient-layer,.ww-hero-branded .ww-ambient-layer,header .ww-ambient-layer').count()==0
            assert page.locator('.ww-ambient-layer').evaluate_all("els=>els.every(e=>e.getAttribute('aria-hidden')==='true'&&getComputedStyle(e).pointerEvents==='none')")
        print('PASS backgrounds',locale,'7 page types / desktop / mobile',flush=True)
    page.goto(BASE+'/workwise/en-hk/')
    page.keyboard.press('Escape')
    section=page.locator('[data-ww-ambient]').first
    section.scroll_into_view_if_needed()
    page.wait_for_function("document.querySelector('[data-ww-ambient]').hasAttribute('data-ww-ambient-running')")
    layer=section.locator(':scope > .ww-ambient-layer')
    before=layer.evaluate("e=>getComputedStyle(e,'::before').translate")
    page.wait_for_timeout(250)
    assert layer.evaluate("e=>getComputedStyle(e,'::before').translate")!=before
    page.emulate_media(reduced_motion='reduce')
    assert layer.evaluate("e=>getComputedStyle(e,'::before').animationName")=='none'
    page.emulate_media(reduced_motion='no-preference')
    page.evaluate("scrollTo({top:document.body.scrollHeight,behavior:'instant'})")
    page.wait_for_timeout(250)
    assert layer.evaluate("e=>getComputedStyle(e,'::before').animationPlayState")=='paused'
    count=page.locator('.ww-ambient-layer').count()
    page.evaluate("window.dispatchEvent(new Event('brand:visit'))")
    page.wait_for_timeout(250)
    assert page.locator('.ww-ambient-layer').count()==count
    assert page.locator('[data-ww-ambient]').evaluate_all("els=>els.every(e=>e.querySelectorAll(':scope > .ww-ambient-layer').length===1)")
    print('PASS movement, reduced motion, offscreen pause and remount',flush=True)
    browser.close()
