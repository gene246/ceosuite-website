"""Audit every public page at desktop, tablet and narrow phone widths."""
import asyncio, json, os
from urllib.parse import urlsplit
from pathlib import Path
from playwright.async_api import async_playwright
ROOT=Path(__file__).resolve().parents[1]
BASE=os.getenv('TEST_BASE_URL','http://127.0.0.1:8080').rstrip('/')
WIDTHS=[int(w) for w in os.getenv('TEST_WIDTHS','1440,768,390,320').split(',')]
CHECK_FONTS=os.getenv('TEST_FONTS')=='1'
REPORT=ROOT/'.playwright-mcp'/('live-layout-audit.json' if BASE.startswith('https:') else 'layout-audit.json')
REPORT.parent.mkdir(exist_ok=True)
async def main():
 failures=[]
 paths=[p.relative_to(ROOT).as_posix() for brand in ['ceosuite','workwise'] for p in (ROOT/brand).rglob('*.html') if 'partials' not in p.parts]
 # Generated locale copies share these templates; the locale matrix checks them
 # separately. Avoid counting them again as independent source pages.
 def source_page(path):
  with (ROOT/path).open('rb') as file:return not file.read(30).startswith(b'<!-- Generated locale route;')
 paths=[path for path in paths if source_page(path)]
 if os.getenv('TEST_ROUTES'):
  selected=os.environ['TEST_ROUTES'].split(',')
  assert set(selected)<=set(paths),'Unknown route in TEST_ROUTES'
  paths=selected
 async with async_playwright() as pw:
  browser=await pw.chromium.launch()
  async def audit(width):
   context=await browser.new_context(viewport={'width':width,'height':900},reduced_motion='reduce')
   await context.route('https://**/*',lambda route:route.continue_() if urlsplit(route.request.url).netloc==urlsplit(BASE).netloc else route.abort())
   page=await context.new_page()
   page.set_default_timeout(8000)
   for number,path in enumerate(paths):
    if number%10==0: print(f"SCAN {width}px {number}/{len(paths)}: {path}",flush=True)
    try:
     response=await page.goto(BASE+'/'+path,wait_until='domcontentloaded',timeout=30000)
     if response and response.status>=400: raise AssertionError(f'HTTP {response.status}')
     await page.evaluate('document.fonts.ready')
     await page.wait_for_timeout(350)
     if CHECK_FONTS:
      font_issue=await page.evaluate('''async()=>{
       const families=['Inter','Arimo','Albert Sans'];
       const loaded=await Promise.all(families.map(async f=>({family:f,count:(await document.fonts.load('16px "'+f+'"')).length})));
       const unexpected=[];
       for(const el of document.querySelectorAll('body *')){
        if(![...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())||!el.getClientRects().length||getComputedStyle(el).visibility==='hidden')continue;
        const font=getComputedStyle(el).fontFamily.split(',')[0].replaceAll('"','');
        if(!families.includes(font))unexpected.push({tag:el.tagName,font,text:el.textContent.trim().slice(0,60)});
       }
       return {unloaded:loaded.filter(f=>!f.count),unexpected};
      }''')
      if font_issue['unloaded'] or font_issue['unexpected']:failures.append({'page':path,'width':width,'fonts':font_issue})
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
  for index in range(0,len(WIDTHS),2):
   await asyncio.gather(*(audit(w) for w in WIDTHS[index:index+2]))
  await browser.close()
 REPORT.write_text(json.dumps(failures,indent=2),encoding='utf-8')
 print(json.dumps(failures,indent=2),flush=True)
 print(f'{len(paths)} routes x {len(WIDTHS)} widths; {len(failures)} issues',flush=True)
 if failures:raise SystemExit(1)
asyncio.run(main())
