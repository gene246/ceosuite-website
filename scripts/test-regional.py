"""Exercise regional globe selection, directory destinations and tour embeds."""
import sys
from playwright.sync_api import sync_playwright

base = (sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8080').rstrip('/')
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome')
    for width in [390,1440]:
        page = browser.new_page(viewport={'width':width,'height':850}, reduced_motion='reduce')
        page.route('**/*', lambda route:route.continue_() if route.request.url.startswith(base+'/') else route.abort())
        page.route('https://my.matterport.com/**', lambda route:route.fulfill(body='Tour fixture'))
        for region, cities, offices in [('southeast-asia',7,13),('east-asia',5,12)]:
            page.goto(f'{base}/ceosuite/{region}.html')
            pins = page.locator('.regional-pin')
            pins.first.wait_for()
            assert pins.count()==cities and page.locator('article').count()==offices
            for pin in pins.all():
                pin.click()
                select = page.locator('#office-preview select')
                if select.count():
                    select.select_option(index=1)
                target = page.locator('#office-preview a').get_attribute('href')
                pin.click()
                assert page.locator(target).evaluate('e=>e===document.activeElement')
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            for url in page.locator('article img, article a[href$=".html"]').evaluate_all('els=>els.map(e=>e.src||e.href)'):
                assert page.request.get(url).ok, url
            page.get_by_text('Take a 3D Tour ↗').click()
            assert page.locator('details[open] iframe').count()==1
        for path in ['ceosuite/', 'ceosuite/east-asia.html']:
            page.goto(f'{base}/{path}',wait_until='domcontentloaded')
            assert page.locator('.region-rail').count()==0
            header = page.locator('header.workspace-header')
            if width<768:
                header.locator('.header-menu-btn:visible').click()
                menu = header.locator('.mobile-menu.active .regional-menu-item')
                menu.locator('button').click()
            else:
                menu = header.locator('.desktop-menu .regional-menu-item')
                menu.hover()
            links = menu.locator('.regional-menu-options a')
            assert links.all_text_contents()==['Southeast Asia','East Asia']
            assert links.first.is_visible()
            links.first.click()
            page.wait_for_url('**/southeast-asia.html')
        page.close()
        print(f'{width}px regional navigation, pins, office links and 3D tour controls passed')
