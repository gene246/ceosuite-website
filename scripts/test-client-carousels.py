"""Client ribbon, perspective testimonial controls and authorized home removal."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
os.environ['PW_TEST_SCREENSHOT_NO_FONTS_READY']='1'
with sync_playwright() as p:
    browser=p.chromium.launch()
    for route,width in [('index.html',1440),('about-us.html',1440),('index.html',390),('about-us.html',320)]:
        page=browser.new_page(viewport={'width':width,'height':900},has_touch=width<700)
        page.goto('http://127.0.0.1:5500/ceosuite/'+route)
        page.wait_for_timeout(5000)
        section=page.locator('.perspective-stories');section.scroll_into_view_if_needed()
        page.wait_for_timeout(1000)
        expect(section.locator('figure[data-side="0"]')).to_have_count(1)
        original=section.locator('[role=status]').inner_text()
        next_button=section.get_by_role('button',name='Next testimonial')
        next_button.hover();page.wait_for_timeout(400)
        arrow=next_button.locator('.flow-arrow')
        assert arrow.evaluate('(e)=>getComputedStyle(e).color')=='rgb(32, 38, 35)'
        assert arrow.evaluate('(e)=>getComputedStyle(e).opacity')=='1'
        next_button.click();page.wait_for_timeout(900)
        assert section.locator('[role=status]').inner_text()!=original
        section.focus();page.keyboard.press('ArrowLeft');page.wait_for_timeout(900)
        expect(section.locator('[role=status]')).to_have_text(original)
        if width<700:
            track=section.locator('.stagger-track')
            track.dispatch_event('pointerdown',{'isPrimary':True,'pointerType':'touch','clientX':250,'clientY':400})
            track.dispatch_event('pointerup',{'isPrimary':True,'pointerType':'touch','clientX':100,'clientY':405})
            assert section.locator('[role=status]').inner_text()!=original
        ribbon=page.locator('.client-glass-ribbon')
        expect(ribbon).to_have_count(1)
        expect(ribbon.locator('.client-logo-group').first.locator('img')).to_have_count(6)
        assert ribbon.locator('.client-logo-group').first.locator('img').evaluate_all('(els)=>els.every(e=>e.complete&&e.naturalWidth&&e.alt)')
        ribbon.hover()
        assert ribbon.locator('.client-logo-track').evaluate('(e)=>getComputedStyle(e).animationPlayState')=='paused'
        if route=='index.html': expect(page.locator('.company-services')).to_have_count(0)
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
        section.scroll_into_view_if_needed();page.screenshot(path=f'docs/reports/glass-refinement/clients-{route}-{width}.png')
        print('PASS',route,width,'hover, keyboard, swipe, logo assets and bounds',flush=True)
        page.close()
    browser.close()
