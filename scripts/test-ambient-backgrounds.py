"""Atmospheric backgrounds must stay decorative, bounded and motion-aware."""
import os,runpy
from pathlib import Path
from playwright.sync_api import sync_playwright
os.environ['PW_TEST_SCREENSHOT_NO_FONTS_READY']='1'
runpy.run_path('scripts/test-glass-refinement.py')['verify_content']()
with sync_playwright() as p:
 b=p.chromium.launch()
 for route in ['ceosuite/','ceosuite/about-us.html','ceosuite/services.html','ceosuite/southeast-asia.html','ceosuite/east-asia.html','workwise/','workwise/spaces.html']:
  for width in [1440,390]:
   q=b.new_page(viewport={'width':width,'height':900},reduced_motion='reduce');errors=[];q.on('pageerror',lambda e:errors.append(str(e)))
   q.goto('http://127.0.0.1:5500/'+route);q.wait_for_timeout(1200)
   sections=q.locator('[data-ambient]');assert sections.count(),route
   assert q.locator('.workspace-intro [data-ambient],.office-atlas[data-ambient],.office-tour[data-ambient],.concept-hero[data-ambient],.ceo-premium-workspace[data-ambient]').count()==0
   for section in sections.all():
    assert section.locator(':scope > .architectural-backdrop').count()==1
    layer=section.locator(':scope > .architectural-backdrop')
    assert layer.get_attribute('aria-hidden')=='true'
    assert layer.evaluate('e=>getComputedStyle(e).pointerEvents')=='none'
    assert layer.locator('i').first.evaluate('e=>getComputedStyle(e).animationName')=='none'
   section=sections.first;section.scroll_into_view_if_needed();q.wait_for_timeout(200)
   assert q.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
   if route in ['ceosuite/about-us.html','workwise/']:
    q.screenshot(path='reports/glass-refinement/ambient-'+route.replace('/','-')+str(width)+'.png')
   q.emulate_media(reduced_motion='no-preference');q.wait_for_timeout(100)
   layer=section.locator(':scope > .architectural-backdrop i').first
   before=layer.evaluate('e=>getComputedStyle(e).transform');q.wait_for_timeout(500)
   assert before!=layer.evaluate('e=>getComputedStyle(e).transform'),route
   assert not errors,errors
   print('PASS',route,width,'decoration, motion, reduced motion, bounds',flush=True);q.close()
 b.close()
