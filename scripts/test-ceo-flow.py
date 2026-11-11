"""Approved Home and regional layouts; run against Live Server at the root."""
import json
import os
import re
from pathlib import Path
from urllib.parse import urlparse
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright, expect

os.environ['PW_TEST_SCREENSHOT_NO_FONTS_READY'] = '1'
ROOT = Path(__file__).resolve().parents[1]
BASE = 'http://127.0.0.1:5500/ceosuite/'
normal = lambda text: re.sub(r'\s+', ' ', text).strip()
original = json.loads((ROOT/'scripts/ceo-home-content.json').read_text(encoding='utf-8'))
for filename in ['index.html', 'home.html']:
    soup = BeautifulSoup((ROOT/'ceosuite'/filename).read_text(encoding='utf-8'), 'html.parser')
    text = normal(soup.main.get_text(' ', strip=True))
    assert all(normal(item) in text for item in original), filename
print('PASS complete original homepage heading, paragraph and list content preserved', flush=True)

with sync_playwright() as p:
    browser = p.chromium.launch()
    for width in [1440, 390, 320]:
        page = browser.new_page(viewport={'width':width, 'height':900}, reduced_motion='reduce')
        errors = []
        page.on('pageerror', lambda error: errors.append(error.stack))
        office_names = []
        for path, expected_count in [('index.html',0),('southeast-asia.html',13),('east-asia.html',12)]:
            page.goto(BASE+path, wait_until='domcontentloaded')
            if expected_count:
                expect(page.locator('.regional-cards article')).to_have_count(expected_count)
                expect(page.locator('.office-atlas')).to_have_count(1)
                city_count = 7 if path.startswith('southeast') else 5
                expect(page.locator('.atlas-pin')).to_have_count(city_count)
                assert page.locator('#atlas-value').inner_text() == 'All'
                office_names += page.locator('[data-office-name]').evaluate_all('es=>es.map(e=>e.dataset.officeName)')
                # The globe and normal city links agree on directory anchors.
                page.locator('.atlas-filter summary').click()
                page.locator('.atlas-choices button').nth(1).click()
                page.wait_for_function("document.querySelector('.office-atlas').dataset.phase==='details'")
                jump=page.locator('.atlas-city-link')
                destination=jump.get_attribute('href')
                jump.click()
                expect(page.locator(destination)).to_be_in_viewport()
                # Tour links retain each office's existing player.
                tours=page.locator('.regional-tour-link').evaluate_all('es=>es.map(e=>e.href)')
                assert len(tours)==(1 if city_count==7 else 2)
                for href in tours:
                    assert href.endswith('#virtual-tour')
                    response=page.request.get(href.split('#')[0])
                    assert response.ok and 'my.matterport.com/show/' in response.text()
                if city_count==5:
                    expect(page.locator('.regional-wise')).to_have_count(2)
                    assert all('/workwise/' in href for href in page.locator('.regional-wise .regional-card-photo').evaluate_all('es=>es.map(e=>e.href)'))
                # Every office has a local detail page and contextual enquiry.
                for href in page.locator('.regional-card-actions a').evaluate_all('es=>es.map(e=>e.href)'):
                    assert urlparse(href).netloc=='127.0.0.1:5500'
                    assert (ROOT/urlparse(href).path.lstrip('/')).is_file()
                assert page.locator('main form').count()==0
            else:
                expect(page.locator('.office-atlas')).to_have_count(1)
                expect(page.locator('.concept-finder')).to_have_count(0)
                expect(page.locator('.flow-region-links a')).to_have_count(2)
                expect(page.locator('.squeeze-panel')).to_have_count(4)
                order=page.locator('main > *').evaluate_all('es=>es.map(e=>e.className)')
                assert next(i for i,x in enumerate(order) if 'ceo-premium-workspace' in x)<next(i for i,x in enumerate(order) if 'ceo-location-near-you' in x)<next(i for i,x in enumerate(order) if 'office-tour' in x)<next(i for i,x in enumerate(order) if 'ceo-text-and-image' in x)
                for i in [1,2,0]:
                    selected=page.locator('[data-tour-office] option').nth(i)
                    page.locator('[data-tour-office]').locator('..').click()
                    page.locator('#workspace-options [role="option"]').nth(i).click()
                    expect(page.locator('.office-tour iframe')).to_have_attribute('src',selected.get_attribute('value'))
                    expect(page.locator('[data-tour-location]')).to_have_attribute('href',selected.get_attribute('data-office-href'))
                for sel in ['.company-services h2','.office-tour h2']:
                    assert page.locator(sel).evaluate('e=>getComputedStyle(e).color')=='rgb(255, 255, 255)',sel
            # Load each chapter as a visitor would; check all images and horizontal bounds.
            for y in range(0, page.evaluate('document.documentElement.scrollHeight'), 650):
                page.evaluate('(y)=>scrollTo({top:y,behavior:"instant"})',y)
                page.wait_for_timeout(60)
            # Hidden slideshow images are intentionally not requested in reduced motion.
            page.locator('main img').evaluate_all("es=>es.forEach(i=>i.loading='eager')")
            page.wait_for_function("[...document.querySelectorAll('main img')].every(i=>i.complete)")
            broken=page.locator('main img').evaluate_all('es=>es.filter(i=>!i.naturalWidth).map(i=>i.src)')
            assert not broken,(path,width,broken)
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(path,width)
            assert not errors,(path,width,errors)
            print('PASS',path,width,'content, images, directory/tour controls and responsive bounds',flush=True)
        assert len(office_names)==25 and len(set(office_names))==25
        page.close()
    browser.close()
