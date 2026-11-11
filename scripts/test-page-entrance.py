from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch()
 for width in [1440,390]:
  page=b.new_page(viewport={'width':width,'height':900})
  page.add_init_script('''window.heroEntries=[];const original=Element.prototype.animate;Element.prototype.animate=function(frames,options){if(['page-hero-entrance','hero-focus'].includes(options?.id))heroEntries.push(options.id);return original.call(this,frames,options)};''')
  for path in ['ceosuite/','ceosuite/office-services.html','ceosuite/contact-us.html','workwise/','workwise/get-in-touch.html']:
   page.goto('http://127.0.0.1:5500/'+path,wait_until='domcontentloaded');page.wait_for_timeout(2600)
   assert page.evaluate('heroEntries.includes("page-hero-entrance") && heroEntries.includes("hero-focus")'),path
   page.wait_for_timeout(1000)
   assert page.locator('.workspace-motion-word,.hero-letter-layer').count()==0
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),path
  page.emulate_media(reduced_motion='reduce');page.reload(wait_until='domcontentloaded');page.wait_for_timeout(700)
  assert page.evaluate('heroEntries.length')==0
  print('PASS',width,'both brands, 5 page entrances, stable layout and reduced motion')
  page.close()
 b.close()
