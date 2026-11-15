"""Audit every public page at desktop, tablet and narrow phone widths."""
import asyncio, json
from pathlib import Path
from playwright.async_api import async_playwright
ROOT=Path(__file__).resolve().parents[1]
REPORT=ROOT/'.playwright-mcp'/'layout-audit.json'
REPORT.parent.mkdir(exist_ok=True)
async def main():
 failures=[]
 paths=[p.relative_to(ROOT).as_posix() for brand in ['ceosuite','workwise'] for p in (ROOT/brand).rglob('*.html') if 'partials' not in p.parts]
 async with async_playwright() as pw:
  browser=await pw.chromium.launch()
  async def audit(width):
   context=await browser.new_context(viewport={'width':width,'height':900},reduced_motion='reduce')
   await context.route('https://**/*',lambda route:route.abort())
   page=await context.new_page()
   page.set_default_timeout(8000)
   for number,path in enumerate(paths):
    if number%10==0: print(f"SCAN {width}px {number}/{len(paths)}: {path}",flush=True)
    try:
     await page.goto('http://127.0.0.1:8080/'+path,wait_until='domcontentloaded',timeout=8000)
     await page.wait_for_timeout(180)
     for position in [0,.5,1]:
      await page.evaluate('(p)=>scrollTo(0,p*(document.documentElement.scrollHeight-innerHeight))',position)
      await page.wait_for_timeout(80)
      issue=await page.evaluate('''()=>{const width=document.documentElement.clientWidth;if(document.documentElement.scrollWidth<=innerWidth+1)return null;return {scrollWidth:document.documentElement.scrollWidth,width,items:[...document.querySelectorAll('main *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&(r.right>innerWidth+2||r.left< -2)&&getComputedStyle(e).position!=='absolute'}).slice(0,8).map(e=>({tag:e.tagName,cls:typeof e.className==='string'?e.className:'svg',text:e.textContent.trim().slice(0,60)}))}}''')
      if issue:
       failures.append({'page':path,'width':width,'issue':issue});break
    except Exception as e:failures.append({'page':path,'width':width,'error':str(e)[:250]})
    REPORT.write_text(json.dumps(failures,indent=2),encoding='utf-8')
   print(f'Scan complete: {width}px, {len(paths)} routes',flush=True)
   await context.close()
  # Two concurrent browsers keep the full route sweep practical without GPU contention.
  await asyncio.gather(audit(1440),audit(390))
  await asyncio.gather(audit(768),audit(320))
  await browser.close()
 REPORT.write_text(json.dumps(failures,indent=2),encoding='utf-8')
 print(json.dumps(failures,indent=2),flush=True)
 print(f'{len(paths)} routes x 4 widths; {len(failures)} issues',flush=True)
 if failures:raise SystemExit(1)
asyncio.run(main())
