"""Content preservation and shared glass interaction checks on root Live Server."""
import hashlib
import json
import os
from pathlib import Path
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright, expect

os.environ['PW_TEST_SCREENSHOT_NO_FONTS_READY'] = '1'
ROOT = Path(__file__).resolve().parents[1]
BASE = 'http://127.0.0.1:5500'


def verify_content():
    baseline = ROOT / 'docs/reports/glass-refinement/baseline.json'
    if not baseline.exists():
        raise AssertionError('Missing pre-change content inventory')
    approved_path = ROOT / 'docs/reports/glass-refinement/approved-intro-revision.json'
    approved = json.loads(approved_path.read_text()) if approved_path.exists() else {}
    for name, original in json.loads(baseline.read_text(encoding='utf-8')).items():
        if name == 'intro-function':
            text = (ROOT / 'shared/js/brand-pages.js').read_text(encoding='utf-8')
            intro = text[text.index('  function openWorkspaceIntro()'):text.index('  openWorkspaceIntro();')]
            assert hashlib.sha256(intro.encode()).hexdigest() == approved.get(name, original['sha256'])
        elif name.endswith('.html'):
            soup = BeautifulSoup((ROOT / name).read_text(encoding='utf-8'), 'html.parser')
            expected_text = list(original['text'])
            if name in ('ceosuite/index.html','ceosuite/home.html'):
                # Explicitly authorized removal; all other content stays protected.
                for text in ['Business support services','Company Registration','Relocation Service','Work Pass and Permit','Accounting & Finance','Book-keeping','Tax','Payroll','HR & Recruitment','Talent Acquisition','Attendance Management','IT & Admin Support','In-house IT Support','Domain Registration and Email','Company Secretary','Explore Business Support Services']:
                    expected_text.remove(text)
            assert sorted(soup.select_one('main').stripped_strings) == sorted(expected_text), name
            for selector, attr, key in [('a[href]', 'href', 'links'), ('img', 'src', 'images'), ('iframe', 'src', 'tours')]:
                expected = list(original[key])
                if name in ('ceosuite/index.html','ceosuite/home.html') and key=='links': expected.remove('services.html')
                assert sorted(e.get(attr, '') for e in soup.select(selector)) == sorted(expected), (name, key)
        else:
            assert hashlib.sha256((ROOT / name).read_bytes()).hexdigest() == approved.get(name, original['sha256']), name
    print('PASS all original content, links, photographs, tours, globe, regional stacks and refresh renderer', flush=True)


def stories(page, width):
    section = page.locator('.glass-stories')
    section.scroll_into_view_if_needed()
    cards = section.locator('figure:not([data-duplicate-story])')
    total = cards.count()
    active = section.locator('figure[data-side="0"]')
    expect(active).to_have_count(1)
    seen = set()
    track_height = section.locator('.stagger-track').bounding_box()['height']
    for _ in range(total):
        bounds=active.bounding_box()
        assert bounds['x']>=0 and bounds['x']+bounds['width']<=width+1
        seen.add(active.locator('blockquote').inner_text())
        section.get_by_role('button',name='Next testimonial').click()
        assert abs(section.locator('.stagger-track').bounding_box()['height']-track_height)<1
    assert len(seen)==total
    assert cards.first.locator('img').evaluate('e=>getComputedStyle(e).mixBlendMode')=='multiply'


def history_restore(page):
    page.goto(BASE+'/ceosuite/',wait_until='domcontentloaded')
    page.locator('.glass-stories').wait_for()
    page.evaluate('window.glassHistoryProof=42')
    page.get_by_role('link',name='Compare Plans',exact=True).first.click()
    page.wait_for_url('**/compare-plans.html')
    assert page.evaluate('window.glassHistoryProof')==42
    page.go_back()
    page.wait_for_url('**/ceosuite/')
    page.set_viewport_size({'width':390,'height':844})
    expect(page.locator('.glass-stories figure[data-side="0"]')).to_have_count(1)
    page.get_by_role('button',name='Next testimonial').click()
    expect(page.locator('.stagger-controls [role=status]')).to_have_text('02 / 06')
    expect(page.locator('.glass-stories')).to_have_attribute('data-glass-in-view','')
    assert page.locator('#architectural-logo-ink').count()==1
    print('PASS history restoration resumes responsive stories and decorative layers',flush=True)


def run():
    verify_content()
    with sync_playwright() as p:
        browser = p.chromium.launch()
        for width, height in [(2560,1440),(1440,1000),(768,1024),(390,844),(320,740)]:
            page = browser.new_page(viewport={'width':width,'height':height}, reduced_motion='reduce', has_touch=width<700)
            errors=[]
            page.on('pageerror',lambda e: errors.append(str(e)))
            page.route('https://**/*', lambda route: route.abort())
            page.goto(BASE+'/ceosuite/',wait_until='domcontentloaded')
            page.locator('.glass-stories').wait_for()
            assert page.locator('.concept-hero').evaluate('e=>e.nextElementSibling.classList.contains("ceo-trust-by-counter")')
            assert page.locator('.ceo-trust-by-counter').evaluate('e=>getComputedStyle(e).backgroundColor') == 'rgb(27, 30, 30)'
            assert page.locator('.atlas-pin').count()==12
            cards=page.locator('.ceo-premium-workspace a.group')
            assert len(set(cards.evaluate_all('es=>es.map(e=>e.offsetHeight)'))) == 1
            sub=page.locator('.ceo-premium-workspace .container-sm>.text-body-small')
            assert sub.evaluate('e=>getComputedStyle(e).color') != 'rgb(255, 255, 255)'
            if width>=1100:
                assert cards.last.bounding_box()['x']+cards.last.bounding_box()['width']<=width+1
            stories(page,width)
            page.locator('.glass-stories').screenshot(path=str(ROOT/f'docs/reports/glass-refinement/home-stories-{width}.png'))
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            if width in [1440,390]:
                page.goto(BASE+'/ceosuite/about-us.html',wait_until='domcontentloaded')
                page.locator('.glass-stories').wait_for()
                stories(page,width)
                page.locator('.glass-stories').screenshot(path=str(ROOT/f'docs/reports/glass-refinement/about-stories-{width}.png'))
                page.goto(BASE+'/ceosuite/office-services.html',wait_until='domcontentloaded')
                gallery=page.locator('.office-expanding');gallery.wait_for()
                assert gallery.locator('.squeeze-panel').count()==25
                for link in gallery.locator('.squeeze-caption a').all():
                    assert page.request.get(link.get_attribute('href')).ok
                gallery.scroll_into_view_if_needed()
                if width==1440:
                    other=gallery.locator('.squeeze-panel:not(.expanded):visible').first
                    expected=other.locator('h3').text_content()
                    other.hover();expect(gallery.locator('.expanded h3')).to_have_text(expected)
                else:
                    assert gallery.locator('.squeeze-track').evaluate('e=>getComputedStyle(e).flexDirection')=='column'
                    gallery.locator('.squeeze-strip[aria-expanded="false"]:visible').first.tap()
                page.mouse.move(0,0)  # Keep pointer hover from overriding keyboard selection.
                gallery.get_by_role('button',name='Next office',exact=True).focus()
                page.keyboard.press('End');expect(gallery.locator('.squeeze-count')).to_have_text('25 / 25')
                page.keyboard.press('Home');expect(gallery.locator('.squeeze-count')).to_have_text('01 / 25')
                gallery.screenshot(path=str(ROOT/f'docs/reports/glass-refinement/office-expanding-{width}.png'))
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            assert not errors, errors
            print('PASS',width,'achievement position, readable/equal cards, balanced stories, expanding office links and bounds',flush=True)
            page.close()
        # Reduced motion freezes every new decorative layer.
        page=browser.new_page(reduced_motion='reduce')
        page.goto(BASE+'/ceosuite/',wait_until='domcontentloaded')
        page.locator('.architectural-backdrop').first.wait_for(state='attached')
        assert page.locator('.architectural-backdrop i').first.evaluate('e=>getComputedStyle(e).animationName')=='none'
        # Real motion stays running in view and pauses offscreen.
        page.emulate_media(reduced_motion='no-preference')
        section=page.locator('.ceo-premium-workspace')
        section.scroll_into_view_if_needed()
        pane=section.locator('.architectural-backdrop i').first
        expect(section).to_have_attribute('data-glass-in-view','')
        one=pane.evaluate('e=>getComputedStyle(e).transform')
        page.wait_for_function('(before)=>getComputedStyle(document.querySelector(".ceo-premium-workspace .architectural-backdrop i")).transform!==before',arg=one)
        page.locator('.flow-next').scroll_into_view_if_needed()
        page.wait_for_function('getComputedStyle(document.querySelector(".ceo-premium-workspace .architectural-backdrop i")).animationPlayState==="paused"')
        print('PASS decorative animation runs only in view and respects reduced motion',flush=True)
        page.emulate_media(reduced_motion='reduce')
        history_restore(page)
        browser.close()


if __name__=='__main__':
    run()
