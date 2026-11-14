"""CEO SUITE arrival lifecycle, interruption and reduced-motion checks."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

BASE=os.environ.get('TEST_BASE_URL','http://127.0.0.1:8080').rstrip('/')
ROOT=Path(__file__).resolve().parents[1]
for path in (ROOT/'ceosuite').rglob('*.html'):
    source=path.read_text(encoding='utf-8')
    if '<main' in source and 'partials' not in path.parts:
        assert 'brand-pages.js' in source,path

with sync_playwright() as p:
    browser=p.chromium.launch()
    for width in [1440,390]:
        page=browser.new_page(viewport={'width':width,'height':900})
        page.route('**/*',lambda r:r.continue_() if r.request.url.startswith(BASE) or r.request.url.startswith('data:') else r.abort())
        errors=[];page.on('pageerror',lambda error:errors.append(str(error)))
        for route in ['index.html','office-services.html','contact-us.html','compare-plans.html','frequently-asked-questions.html','locations.html']:
            page.goto(f'{BASE}/ceosuite/{route}',wait_until='domcontentloaded')
            page.wait_for_function('Number(document.documentElement.dataset.pageArrivalCount)>0',timeout=15000)
            assert page.locator('main [data-page-arrival]').count()>0,route
            page.keyboard.press('Shift')  # Interruption settles every element immediately.
            assert page.evaluate('!document.getAnimations().some(a=>a.id==="ceo-page-arrival")')
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
            print('PASS direct arrival and interruption',width,route,flush=True)
        page.goto(BASE+'/ceosuite/index.html',wait_until='domcontentloaded')
        page.wait_for_function('Number(document.documentElement.dataset.pageArrivalCount)>0',timeout=15000)
        page.evaluate('window.arrivalDocument=document')
        page.evaluate('BrandNavigation.visit(new URL("compare-plans.html",location.href))')
        page.wait_for_selector('.office-comparison')
        page.wait_for_function('Number(document.documentElement.dataset.pageArrivalCount)>1')
        assert page.evaluate('document===window.arrivalDocument')
        page.go_back();page.wait_for_selector('.concept-hero')
        page.wait_for_function('Number(document.documentElement.dataset.pageArrivalCount)>2')
        page.keyboard.press('Shift')
        page.locator('.concept-gallery a').first.click()
        frame=page.frame_locator('iframe[data-brand-view="ceosuite"]:visible')
        expect(frame.locator('main')).to_be_visible()
        expect(frame.locator('html')).to_have_attribute('data-page-arrival-count','1',timeout=15000)
        page.go_back();page.wait_for_selector('.concept-hero:visible')
        assert page.evaluate('document===window.arrivalDocument')
        assert not errors,errors
        page.emulate_media(reduced_motion='reduce')
        page.goto(BASE+'/ceosuite/contact-us.html',wait_until='domcontentloaded')
        page.wait_for_selector('.enquiry-flow');page.wait_for_timeout(300)
        assert page.evaluate('!document.getAnimations().some(a=>a.id==="ceo-page-arrival")')
        page.goto(BASE+'/workwise/index.html',wait_until='domcontentloaded')
        page.wait_for_timeout(300)
        assert page.locator('[data-page-arrival]').count()==0
        print('PASS partial, history, office view, reduced motion and brand isolation',width,flush=True)
        page.close()
    browser.close()
