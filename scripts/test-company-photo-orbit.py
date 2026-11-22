from tempfile import gettempdir
from pathlib import Path
"""Company carousel, static copy, responsive bounds and glass button regressions."""
import os
from playwright.sync_api import sync_playwright
os.environ['PW_TEST_SCREENSHOT_NO_FONTS_READY']='1'
with sync_playwright() as p:
    browser=p.chromium.launch()
    for width in [1440,390,320]:
        page=browser.new_page(viewport={'width':width,'height':1000})
        errors=[]
        page.on('pageerror',lambda error:errors.append(str(error)))
        page.goto('http://127.0.0.1:5500/ceosuite/',wait_until='domcontentloaded')
        orbit=page.locator('.company-photo-orbit')
        orbit.locator('[data-position="front"]').wait_for()
        orbit.scroll_into_view_if_needed()
        page.wait_for_timeout(1000)
        copy=page.locator('.company-profile-expanded')
        assert copy.locator('p').count()==3
        assert page.locator('details.company-profile').count()==0
        text=copy.inner_text()
        initial=orbit.locator('[data-position="front"]').get_attribute('src')
        page.wait_for_timeout(5200)
        assert orbit.locator('[data-position="front"]').get_attribute('src')!=initial
        assert copy.inner_text()==text
        page.get_by_role('button',name='Next office photo',exact=True).click()
        page.wait_for_timeout(800)
        assert orbit.locator('[data-position="front"]').count()==1
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        advantage=page.locator('[data-flow-glass]')
        assert advantage.get_attribute('href')=='about-us.html'
        advantage.hover()
        page.wait_for_timeout(350)
        assert advantage.evaluate('e=>getComputedStyle(e).color')=='rgb(255, 255, 255)'
        assert 'blur' in advantage.evaluate('e=>getComputedStyle(e).backdropFilter')
        learn=page.locator('.workspace-learn').first
        learn.hover()
        page.wait_for_timeout(350)
        assert learn.evaluate('e=>getComputedStyle(e).color')=='rgb(255, 255, 255)'
        next_button=page.get_by_role('button',name='Next testimonial',exact=True)
        before=page.locator('.stagger-controls [role="status"]').inner_text()
        next_button.click()
        assert page.locator('.stagger-controls [role="status"]').inner_text()!=before
        page.emulate_media(reduced_motion='reduce')
        orbit.scroll_into_view_if_needed()
        assert orbit.locator('.orbit-pause').is_hidden()
        reduced=orbit.locator('[data-position="front"]').get_attribute('src')
        page.wait_for_timeout(5200)
        assert orbit.locator('[data-position="front"]').get_attribute('src')==reduced
        assert not errors,errors
        print('PASS',width,'rotation, static content, buttons, mobile bounds and reduced motion',flush=True)
        if width==390:
            orbit.screenshot(path=str(Path(gettempdir()) / 'company-orbit-mobile.png'))
        page.close()
    browser.close()
