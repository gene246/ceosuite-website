import asyncio,json
from pathlib import Path
from playwright.async_api import async_playwright
ROOT=Path(__file__).resolve().parents[1]
LOCALES=['en-sg','zh-sg','en-hk','zh-hk','en-cn','zh-cn','en-my','ms-my','en-kr','ko-kr','en-id','id-id','en-ph','fil-ph','en-th','th-th','en-vn','vi-vn','en-jp','ja-jp']
async def main():
 failures=[];count=0
 async with async_playwright() as pw:
  browser=await pw.chromium.launch()
  async def scan(locales):
   nonlocal count
   context=await browser.new_context(reduced_motion='reduce')
   await context.route('https://**/*',lambda r:r.abort())
   page=await context.new_page()
   for locale in locales:
    for route in ['','contact-us/?type=serviceBooking','careers/','partner-page/','virtual-offices/','blog/','news/']:
     try:
      await page.set_viewport_size({'width':1440,'height':900})
      await page.goto('http://127.0.0.1:8080/'+locale+'/'+route,wait_until='domcontentloaded')
      await page.wait_for_function("document.documentElement.dataset.localeReady==='true'")
      await page.evaluate('document.fonts.ready')
      await page.wait_for_timeout(150)
      for width in [1440,390]:
       await page.set_viewport_size({'width':width,'height':900})
       issue=await page.evaluate('''()=>({overflow:document.documentElement.scrollWidth>innerWidth+1,badButtons:[...document.querySelectorAll('main .ceo-button')].filter(e=>e.checkVisibility()&&getComputedStyle(e).color===getComputedStyle(e).backgroundColor).map(e=>e.innerText),hero:document.querySelector('.partner-landing,.careers-editorial')?.innerText})''')
       if issue['overflow'] or issue['badButtons']:failures.append({'locale':locale,'route':route,'width':width,**issue})
       if not locale.startswith('en-') and issue.get('hero') and any(t in issue['hero'] for t in ['Our Expertise.','Make Room','Grow your career','Turn your space']):failures.append({'locale':locale,'route':route,'untranslatedHero':issue['hero']})
       count+=1
     except Exception as e:failures.append({'locale':locale,'route':route,'error':str(e)[:180]})
    print('PASS SCAN',locale,flush=True)
   await context.close()
  await asyncio.gather(scan(LOCALES[::2]),scan(LOCALES[1::2]))
  await browser.close()
 (ROOT/'.playwright-mcp/final-locale-matrix.json').write_text(json.dumps(failures,indent=2),encoding='utf-8')
 print(count,'checks;',len(failures),'issues',flush=True)
 if failures:raise SystemExit(1)
asyncio.run(main())
