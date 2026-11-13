"""Country navigation, removed regional routes and readable homepage controls."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT=Path(__file__).resolve().parents[1]
BASE=os.environ.get('TEST_BASE_URL','http://127.0.0.1:8080').rstrip('/')
for name in ['southeast-asia','east-asia']:
    assert not (ROOT/'ceosuite'/f'{name}.html').exists()
    for brand in ['ceosuite','workwise']:
        for page in (ROOT/brand).rglob('*.html'):
            assert f'{name}.html' not in page.read_text(encoding='utf-8'),page

with sync_playwright() as p:
    browser=p.chromium.launch()
    for width in [1440,1024,768,390,320]:
        page=browser.new_page(viewport={'width':width,'height':960},reduced_motion='reduce')
        for brand in ['ceosuite','workwise']:
            page.goto(f'{BASE}/{brand}/index.html',wait_until='domcontentloaded')
            expect(page.locator('.office-atlas')).to_have_count(1)
            expect(page.locator('.atlas-pin')).to_have_count(12 if brand=='ceosuite' else 1)
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
            if width>=1024:
                trigger=page.locator('.desktop-menu .regional-menu-item>button')
                trigger.hover()
                trigger.click()
                expect(trigger).to_have_attribute('aria-expanded','true')
                assert page.locator('.desktop-menu .nav-menu').evaluate('e=>[...e.children].every((li,i,a)=>!i||a[i-1].getBoundingClientRect().right<=li.getBoundingClientRect().left)')
                panel=page.locator('.desktop-menu .regional-menu-options')
                box=panel.bounding_box()
                assert box['x']>=0 and box['x']+box['width']<=width
                if brand=='ceosuite':assert panel.locator('.location-country-label').first.inner_text().upper()=='SINGAPORE'
                trigger.click()
                expect(trigger).to_have_attribute('aria-expanded','false')
                trigger.press('ArrowDown')
                expect(panel.locator('a').first).to_be_focused()
                page.keyboard.press('Escape')
                expect(trigger).to_be_focused()
            else:
                page.locator('.header-menu-btn:visible').click()
                menu=page.locator('.mobile-menu.active')
                menu.get_by_role('button',name='Locations',exact=True).click()
                expect(menu.locator('.regional-menu-options a').first).to_be_visible()
                page.locator('.header-close-btn:visible').click()
            if brand=='ceosuite':
                button=page.locator('.workspace-learn .glass-button').first
                button.scroll_into_view_if_needed()
                styles=button.evaluate('e=>({background:getComputedStyle(e).backgroundImage,color:getComputedStyle(e.querySelector(".glass-button-text")).color})')
                assert 'gradient' in styles['background'] and styles['color']=='rgb(255, 252, 247)',styles
            print('PASS homepage navigation and controls',brand,width,flush=True)
        page.close()
    browser.close()
