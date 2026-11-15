"""Audit shared decorative backgrounds across both brands without changing page flows."""
import asyncio, json, os
from pathlib import Path
from playwright.async_api import async_playwright
ROOT=Path(__file__).resolve().parents[1]
BASE='http://127.0.0.1:8080'
async def main():
 routes=[p.relative_to(ROOT).as_posix() for brand in ('ceosuite','workwise') for p in (ROOT/brand).rglob('*.html') if 'partials' not in p.parts]
 if os.getenv('TEST_ROUTES'):
  selected=os.environ['TEST_ROUTES'].split(',')
  assert set(selected)<=set(routes),'Unknown route'
  routes=selected
 findings=[]
 async with async_playwright() as pw:
  browser=await pw.chromium.launch()
  async def scan(width):
   context=await browser.new_context(viewport={'width':width,'height':900},reduced_motion='reduce')
   await context.route('https://**/*',lambda r:r.abort())
   page=await context.new_page()
   for i,route in enumerate(routes):
    await page.goto(BASE+'/'+route,wait_until='domcontentloaded')
    await page.evaluate('document.fonts.ready')
    await page.wait_for_timeout(120)
    result=await page.evaluate("""()=>{
     const main=document.querySelector('main');if(!main)return [];
     const bounds=main.getBoundingClientRect();
     return [...main.querySelectorAll('[data-ambient]')].filter(el=>{
      const r=el.getBoundingClientRect(),b=el.querySelector(':scope > .architectural-backdrop');
      return r.width>0&&r.height>100&&b&&getComputedStyle(b).display!=='none'&&(r.left>bounds.left+3||r.right<bounds.right-3);
     }).map(el=>({class:el.className,width:Math.round(el.getBoundingClientRect().width),ambient:el.dataset.ambient}));
    }""")
    if result:findings.append({'route':route,'width':width,'insetBackgrounds':result})
    if i%30==0:print(f'{width}px: {i}/{len(routes)}',flush=True)
   await context.close()
  await asyncio.gather(scan(1440),scan(390))
  await browser.close()
 report=ROOT/'.playwright-mcp/section-surfaces.json'
 report.write_text(json.dumps(findings,indent=2),encoding='utf-8')
 print(f'{len(routes)} routes x 2 widths; {len(findings)} inset backgrounds. {report}',flush=True)
 if findings:raise SystemExit(1)
asyncio.run(main())
