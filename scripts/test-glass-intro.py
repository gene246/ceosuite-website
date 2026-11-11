"""Initial-load glass reveal: full viewport, resolved brand before zoom, cleanup."""
import os
from playwright.sync_api import sync_playwright
os.environ['PW_TEST_SCREENSHOT_NO_FONTS_READY']='1'
with sync_playwright() as p:
 b=p.chromium.launch()
 for width,height in [(2560,1440),(1440,950),(390,844),(320,740)]:
  q=b.new_page(viewport={'width':width,'height':height})
  q.goto('http://127.0.0.1:5500/ceosuite/',wait_until='commit')
  intro=q.locator('.glass-intro.intro-ready');intro.wait_for()
  box=intro.bounding_box();assert box['width']==width and box['height']==height
  intro.evaluate("e=>e.getAnimations({subtree:true}).forEach(a=>{a.pause();a.currentTime=1800})")
  mark=q.locator('.glass-intro-wordmark')
  assert mark.evaluate('e=>getComputedStyle(e).filter')=='blur(0px)'
  assert q.locator('.glass-intro-wordmark img').evaluate('e=>e.complete&&e.naturalWidth>0')
  assert q.locator('.glass-intro-brand').evaluate('e=>getComputedStyle(e).opacity')=='1'
  if width==1440:q.screenshot(path='C:/Users/ezinn/AppData/Local/Temp/glass-intro.png')
  intro.wait_for(state='detached')
  q.reload(wait_until='commit');q.locator('.glass-intro').wait_for();q.get_by_role('button',name='Skip Intro').click();assert q.locator('.glass-intro').count()==0
  q.emulate_media(reduced_motion='reduce');q.reload(wait_until='commit');q.wait_for_timeout(400);assert q.locator('.workspace-intro').count()==0
  print('PASS',width,'viewport, reveal before zoom, refresh, skip and reduced motion',flush=True)
  q.close()
 b.close()
