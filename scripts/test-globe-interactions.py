"""Globe resolution, projection, software fallback and unrestricted dragging."""
import os
from playwright.sync_api import sync_playwright, expect
BASE=os.environ.get('TEST_BASE_URL','http://127.0.0.1:8080').rstrip('/')

with sync_playwright() as p:
    browser=p.chromium.launch()
    samples=[]
    for mode in ['webgl','limited-texture','software']:
        context=browser.new_context(viewport={'width':1440,'height':960},device_scale_factor=2,reduced_motion='reduce')
        context.route('**/*',lambda r:r.continue_() if r.request.url.startswith(BASE) or r.request.url.startswith('data:') else r.abort())
        if mode=='software':
            context.add_init_script("const original=HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext=function(type,...args){return type==='webgl'?null:original.call(this,type,...args)}")
        if mode=='limited-texture':
            context.add_init_script("const original=WebGLRenderingContext.prototype.getParameter; WebGLRenderingContext.prototype.getParameter=function(key){return key===this.MAX_TEXTURE_SIZE?2048:original.call(this,key)}")
        page=context.new_page()
        errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(BASE+'/ceosuite/index.html',wait_until='domcontentloaded')
        globe=page.locator('.atlas-map');globe.scroll_into_view_if_needed()
        canvas=globe.locator('canvas').first
        expect(canvas).to_have_attribute('data-renderer','software' if mode=='software' else 'webgl')
        expect(page.locator('.atlas-pin:not([hidden])')).to_have_count(12)
        sizes=canvas.evaluate('e=>[e.width,e.height,e.clientWidth,e.parentElement.clientHeight]')
        assert sizes[0]==sizes[1] and sizes[0]>sizes[2]
        assert .6<sizes[3]/sizes[2]<.65,sizes
        before=globe.get_attribute('data-pitch')
        box=globe.bounding_box();x=box['x']+box['width']*.7;y=box['y']+80
        page.mouse.move(x,y);page.mouse.down();page.mouse.move(x-90,y+160,steps=6);page.mouse.up()
        assert globe.get_attribute('data-pitch')!=before
        assert page.locator('.office-atlas').get_attribute('data-phase') is None
        if mode=='webgl':
            page.locator('.atlas-earth-layer').evaluate('e=>{window.testContext=e.getContext("webgl").getExtension("WEBGL_lose_context");testContext.loseContext();}')
            expect(canvas).to_have_attribute('data-renderer','software')
            page.wait_for_timeout(200)
            page.evaluate('testContext.restoreContext()')
            expect(canvas).to_have_attribute('data-renderer','webgl')
        # 150 CSS pixels at DPR 2 covers the native canvas 300px default-size edge case.
        values=page.evaluate('''async()=>{
            const {sphereRenderer}=await import('/shared/js/atlas-sphere.js');
            const c=document.createElement('canvas');c.style.cssText='width:150px;height:150px;position:fixed;top:0';document.body.append(c);
            const render=sphereRenderer(c);render(1.88,.35);
            const gpu=c.nextElementSibling?.classList.contains('atlas-earth-layer')?c.nextElementSibling:null,values=[];
            const data=gpu?new Uint8Array(c.width*c.height*4):c.getContext('2d').getImageData(0,0,c.width,c.height).data;
            if(gpu){const gl=gpu.getContext('webgl');gl.readPixels(0,0,c.width,c.height,gl.RGBA,gl.UNSIGNED_BYTE,data);}
            for(let y=.2;y<.81;y+=.15)for(let x=.2;x<.81;x+=.15){const row=gpu?c.height-1-Math.floor(y*c.height):Math.floor(y*c.height);const i=4*(row*c.width+Math.floor(x*c.width));values.push(...data.slice(i,i+4));}
            const result={values,width:c.width,height:c.height};render.dispose();c.remove();return result;
        }''')
        assert values['width']==values['height']==300
        assert max(values['values'])==255 and sum(values['values'])>1000
        samples.append(values['values'])
        assert not errors,errors
        print('PASS globe',mode,'resolution/crop/two-axis drag',sizes,flush=True)
        context.close()
    # Same inverse projection: colours should agree away from thin borders/gridlines.
    for values in samples[1:]:
        difference=sum(abs(a-b) for a,b in zip(samples[0],values))/len(values)
        assert difference<12,difference
    # Use one CDP input session for the whole gesture and subsequent taps.
    context=browser.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,reduced_motion='reduce')
    context.route('**/*',lambda r:r.continue_() if r.request.url.startswith(BASE) or r.request.url.startswith('data:') else r.abort())
    page=context.new_page()
    client=context.new_cdp_session(page)
    def touch(kind,x,y):
        client.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':[] if kind=='touchEnd' else [{'x':x,'y':y,'id':1}]})
    def tap(locator):
        locator.scroll_into_view_if_needed();box=locator.bounding_box()
        x=box['x']+box['width']/2;y=box['y']+box['height']/2
        touch('touchStart',x,y);page.wait_for_timeout(80);touch('touchEnd',x,y)
    # Work Wise's redesigned homepage no longer mounts the globe.
    for brand in ['ceosuite']:
        page.goto(f'{BASE}/{brand}/index.html',wait_until='domcontentloaded')
        globe=page.locator('.atlas-map');globe.scroll_into_view_if_needed()
        before=globe.get_attribute('data-pitch');box=globe.bounding_box()
        x=box['x']+box['width']*.7;y=box['y']+60
        touch('touchStart',x,y)
        for i in range(1,6):
            touch('touchMove',x-i*8,y+i*10);page.wait_for_timeout(30)
        touch('touchEnd',x,y)
        assert globe.get_attribute('data-pitch')!=before
        page.wait_for_timeout(150)
        tap(page.locator('.atlas-filter summary'))
        expect(page.locator('.atlas-filter')).to_have_attribute('open','')
        tap(page.locator('.atlas-choices button').get_by_text('Singapore' if brand=='ceosuite' else 'Hong Kong',exact=True))
        expect(page.locator('.office-atlas')).to_have_attribute('data-phase','details')
        tap(page.locator('.atlas-building-pin').first)
        expect(page.locator('.atlas-building-popup')).to_be_visible()
        print('PASS touch drag, state selection and office popup',brand,flush=True)
    context.close()
    browser.close()
print('PASS renderer projections agree')
