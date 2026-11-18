"""Homepage-only hero layout, reversible scrolling, anchors and reduced motion."""
import json, os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT=Path(__file__).resolve().parents[1]
BASE=os.getenv('TEST_BASE_URL','http://localhost:8080').rstrip('/')
locales=json.loads((ROOT/'shared/data/localization/regions.json').read_text(encoding='utf-8'))['workwise']['locales']
with sync_playwright() as pw:
    browser=pw.chromium.launch()
    page=browser.new_page(viewport={'width':1440,'height':1000})
    page.route('https://**/*',lambda r:r.abort())
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    for locale in locales:
        page.goto(f'{BASE}/workwise/{locale}/',wait_until='domcontentloaded')
        page.wait_for_function("document.documentElement.dataset.localeReady==='true'")
        page.keyboard.press('Escape')
        page.wait_for_function("!document.documentElement.hasAttribute('data-wise-intro')")
        hero=page.locator('.ww-hero-branded')
        expect(hero.locator('.ww-small-note,.brand-switch-row')).to_have_count(0)
        icons=page.locator('.ww-benefit-icon svg')
        expect(icons).to_have_count(4)
        styles=icons.evaluate_all("(els)=>els.map(e=>{const s=getComputedStyle(e);return [s.width,s.height,s.color,s.strokeWidth]})")
        assert all(s==['24px','24px','rgb(41, 36, 106)','1.75px'] for s in styles),(locale,'icon consistency',styles)
        wave=page.locator('.ww-wave').first
        expect(page.locator('.ww-hero-waves')).to_have_count(1)
        expect(page.locator('.ww-hero-atmosphere')).to_have_attribute('aria-hidden','true')
        page.wait_for_function("document.querySelector('.ww-hero-scroll').hasAttribute('data-waves-running')")
        wave_before=wave.evaluate('e=>getComputedStyle(e).transform')
        page.wait_for_timeout(150)
        assert wave.evaluate('e=>getComputedStyle(e).transform')!=wave_before,(locale,'waves not moving')
        for width,height in [(1440,1000),(768,1024),(390,844),(320,568)]:
            page.set_viewport_size({'width':width,'height':height})
            page.evaluate("scrollTo({top:0,behavior:'instant'})")
            page.wait_for_timeout(160)
            assert not page.evaluate('document.documentElement.scrollWidth>innerWidth+1'),(locale,width)
            expect(page.locator('.ww-hero-actions a')).to_have_count(2)
            assert page.locator('.ww-hero-visual img').evaluate_all('(els)=>els.every(e=>e.complete&&e.naturalWidth>0)'),(locale,'hero images')
            place=page.locator('.ww-hero-place')
            assert '/location/nan-fung-tower' in place.get_attribute('href'),(locale,'location link')
            assert place.evaluate('''e=>{const r=e.getBoundingClientRect();const y=r.top+r.height/2;if(y<100||y>innerHeight)return true;return [.2,.8,.95].every(t=>e.contains(document.elementFromPoint(r.left+r.width*t,y)));}'''),(locale,width,'covered location link')
            for action in page.locator('.ww-hero-actions a').all():
                box=action.bounding_box()
                assert box['x']>=0 and box['x']+box['width']<=width+1,(locale,width)
                assert action.evaluate('''e=>{const r=e.getBoundingClientRect();const y=r.top+r.height/2;if(y<100||y>innerHeight)return true;return [.2,.8,.95].every(t=>e.contains(document.elementFromPoint(r.left+r.width*t,y)));}'''),(locale,width,'covered action')
            before=hero.evaluate('e=>getComputedStyle(e).transform')
            page.evaluate("scrollTo({top:Math.max(0,document.querySelector('.ww-hero').offsetHeight-innerHeight+100)+innerHeight*.4,behavior:'instant'})")
            page.wait_for_timeout(180)
            assert hero.evaluate('e=>getComputedStyle(e).transform')!=before,(locale,width,'no exit')
            assert not page.evaluate('document.documentElement.scrollWidth>innerWidth+1'),(locale,width,'scroll overflow')
            page.evaluate("scrollTo({top:0,behavior:'instant'})")
            page.wait_for_timeout(180)
            assert hero.evaluate('e=>getComputedStyle(e).transform')==before,(locale,width,'not reversible')
        page.locator('.ww-hero-actions a').first.click()
        page.wait_for_timeout(900)
        target=page.locator('#find-your-space').bounding_box()
        assert 0<=target['y']<200,(locale,'anchor',target)
        assert f'/workwise/{locale}/' in page.url
        page.emulate_media(reduced_motion='reduce')
        page.evaluate("scrollTo({top:0,behavior:'instant'})")
        page.wait_for_timeout(100)
        assert hero.evaluate('e=>getComputedStyle(e).transform')=='none'
        assert hero.evaluate('e=>getComputedStyle(e).position')=='relative'
        assert wave.evaluate('e=>getComputedStyle(e).animationName')=='none',(locale,'reduced motion waves')
        page.evaluate("scrollTo({top:document.body.scrollHeight,behavior:'instant'})")
        page.wait_for_timeout(150)
        assert not page.locator('.ww-hero-scroll').evaluate("e=>e.hasAttribute('data-waves-running')"),(locale,'offscreen waves')
        page.emulate_media(reduced_motion='no-preference')
        print('PASS hero',locale,'desktop/tablet/mobile, scroll, anchor, reduced motion',flush=True)
    page.goto(BASE+'/workwise/en-hk/spaces/')
    expect(page.locator('.ww-hero-scroll')).to_have_count(0)
    for locale,width,height in [('en-hk',390,844),('zh-hk',320,568)]:
        touch=browser.new_page(viewport={'width':width,'height':height},is_mobile=True,has_touch=True)
        touch.route('https://**/*',lambda r:r.abort())
        touch.goto(f'{BASE}/workwise/{locale}/')
        touch.wait_for_function("document.documentElement.dataset.localeReady==='true'")
        touch.keyboard.press('Escape')
        touch.wait_for_function("!document.documentElement.hasAttribute('data-wise-intro')")
        touch.locator('.ww-hero-actions a').first.tap()
        touch.wait_for_timeout(1000)
        assert 0<=touch.locator('#find-your-space').bounding_box()['y']<200
        assert not touch.evaluate('document.documentElement.scrollWidth>innerWidth+1')
        print('PASS touch hero',locale,width,flush=True)
        touch.close()
    assert not errors,errors
    browser.close()
