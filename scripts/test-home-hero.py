"""Homepage viewport coverage, finder and counter completion on Live Server."""
import sys
from playwright.sync_api import sync_playwright, expect

BASE = (sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:5500').rstrip('/')
with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page()
    page.add_init_script('''window.statPops=[];
      const original=Element.prototype.animate;
      Element.prototype.animate=function(frames,options){
        if(options?.id==='stat-completion') statPops.push(this.textContent);
        return original.call(this,frames,options);
      };''')
    for width, height in [(2560,1440),(1920,1080),(1440,900),(768,1024),(390,844),(320,740)]:
        page.set_viewport_size({'width':width,'height':height})
        page.goto(BASE+'/ceosuite/'+('home.html' if width==390 else 'index.html'))
        page.wait_for_function("document.querySelector('#home-title')?.classList.contains('hero-resting-shimmer')")
        hero=page.locator('.concept-hero')
        box=hero.bounding_box()
        assert abs(box['x'])<1 and abs(box['width']-width)<1, (width,box)
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'), width
        assert abs(box['y']+box['height']-height)<2, (width,box,height)
        expect(page.locator('#home-title')).to_have_text('Asia’s Premium Serviced Offices for Rent')
        assert page.locator('#home-title').evaluate('e=>getComputedStyle(e).color')=='rgb(255, 255, 255)', width
        for selector in ['#home-title','.concept-actions']:
            item=page.locator(selector).bounding_box()
            assert item['x']>=0 and item['x']+item['width']<=width+1, (width,selector,item)
            assert item['y']+item['height']<=box['y']+box['height'], (width,selector)
        expect(hero.locator('.concept-gallery a')).to_have_attribute('href',__import__('re').compile('location/'))
        counters=page.locator('.counter-number')
        counters.first.scroll_into_view_if_needed()
        page.wait_for_timeout(850)
        # On small screens each row must enter independently.
        for counter in counters.all():
            counter.scroll_into_view_if_needed()
            expect(counter).to_have_text(format(int(counter.get_attribute('data-number')),',')+(counter.get_attribute('data-sign') or ''),timeout=1100)
        page.wait_for_timeout(100)
        assert len(page.evaluate('statPops'))==3, (width,page.evaluate('statPops'))
        print(f'PASS {width}px: full-width hero, readable text, counters and completion pulse')
    page.emulate_media(reduced_motion='reduce')
    page.goto(BASE+'/ceosuite/')
    page.locator('.counter-number').last.scroll_into_view_if_needed()
    expect(page.locator('.counter-number').last).to_have_text('100,000+')
    assert page.evaluate('statPops.length')==0
    # Existing form submission still takes the selected location into the listing.
    page.locator('.concept-finder select[name=ceo_loc]').select_option('singapore',force=True)
    page.locator('.concept-finder button[type=submit]').click()
    page.wait_for_url('**/*ceo_loc=singapore*')
    print('PASS reduced motion and Singapore finder navigation')
    browser.close()
