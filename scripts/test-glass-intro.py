"""Reference glass renderer, refresh lifecycle and no-WebGL fallback."""
import os
from playwright.sync_api import sync_playwright,expect
os.environ['PW_TEST_SCREENSHOT_NO_FONTS_READY']='1'
with sync_playwright() as p:
 b=p.chromium.launch()
 for width,height in [(1440,900),(390,844),(320,740)]:
  q=b.new_page(viewport={'width':width,'height':height});errors=[];q.on('pageerror',lambda e:errors.append(str(e)))
  q.goto('http://127.0.0.1:5500/ceosuite/',wait_until='commit')
  intro=q.locator('.shader-intro')
  result=q.wait_for_function('()=>{const e=document.querySelector(".shader-intro");return e && {width:e.clientWidth,height:e.clientHeight,canvas:!!e.querySelector("canvas")}}').json_value()
  assert result=={'width':width,'height':height,'canvas':True}
  intro.wait_for(state='detached',timeout=12000)
  q.reload(wait_until='commit');q.locator('.workspace-intro').wait_for();q.get_by_role('button',name='Skip Intro').click()
  q.wait_for_timeout(1200);assert q.locator('.workspace-intro,.liquid-logo-canvas').count()==0
  q.emulate_media(reduced_motion='reduce');q.reload(wait_until='domcontentloaded');assert q.locator('.workspace-intro').count()==0
  assert not errors,errors
  print('PASS',width,'shader, viewport, cleanup, refresh, skip, reduced motion',flush=True);q.close()
 q=b.new_page();q.add_init_script("const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...args){return type==='webgl2'?null:original.call(this,type,...args)}")
 q.goto('http://127.0.0.1:5500/ceosuite/',wait_until='commit');q.locator('.glass-intro.intro-ready').wait_for();assert q.locator('.shader-intro').count()==0
 q.locator('.workspace-intro').wait_for(state='detached');print('PASS no-WebGL fallback',flush=True)
 b.close()
