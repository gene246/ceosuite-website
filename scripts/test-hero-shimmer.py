from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch()
    for width in [1440, 390]:
        page = browser.new_page(viewport={'width': width, 'height': 900})
        page.add_init_script('''window.shineDuringEntrance=false;
          const animate=Element.prototype.animate;
          Element.prototype.animate=function(frames,options){
            if(options?.id==='hero-focus') window.shineDuringEntrance=this.classList.contains('hero-resting-shimmer');
            return animate.call(this,frames,options);
          };''')
        for path in ['ceosuite/', 'ceosuite/office-services.html', 'ceosuite/contact-us.html', 'workwise/', 'workwise/get-in-touch.html']:
            page.goto('http://127.0.0.1:5500/'+path, wait_until='domcontentloaded')
            title = page.locator('[data-focus-title]').first
            page.wait_for_function("document.querySelector('[data-focus-title]')?.classList.contains('hero-resting-shimmer')")
            page.wait_for_timeout(150)
            assert not page.evaluate('shineDuringEntrance'), path
            state = title.evaluate('''el=>{const s=getComputedStyle(el);return {name:s.animationName,duration:s.animationDuration,state:s.animationPlayState,text:el.textContent,position:s.backgroundPosition}}''')
            assert state['name']=='hero-resting-shine' and state['duration']=='10s' and state['state']=='running', (path,state)
            bounds = title.bounding_box()
            title.evaluate("el=>{el.getAnimations().find(a=>a.animationName==='hero-resting-shine').currentTime=7800}")
            page.wait_for_timeout(100)
            assert title.evaluate('el=>getComputedStyle(el).backgroundPosition') != state['position'], path
            assert title.bounding_box()==bounds and title.text_content()==state['text'], path
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'), path
            page.evaluate("scrollTo({top:document.body.scrollHeight,behavior:'instant'})")
            page.wait_for_timeout(700)
            assert title.evaluate('el=>getComputedStyle(el).animationPlayState')=='paused', path
        page.emulate_media(reduced_motion='reduce')
        page.reload(wait_until='domcontentloaded')
        page.wait_for_timeout(500)
        title=page.locator('[data-focus-title]').first
        assert title.evaluate('el=>getComputedStyle(el).animationName')=='none'
        assert title.evaluate('el=>getComputedStyle(el).webkitTextFillColor')!='rgba(0, 0, 0, 0)'
        print('PASS',width,'five hero pages: sequenced looping sheen, stable text/layout, offscreen pause and reduced motion')
        page.close()
    browser.close()
