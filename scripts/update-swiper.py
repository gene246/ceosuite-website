"""Replace only Swiper's webpack module using the integrity-verified npm release.

No package installation or lifecycle scripts; recovered theme initializers stay intact.
"""
import base64
import hashlib
import io
import json
import re
import tarfile
from pathlib import Path
from urllib.request import urlopen

VERSION = '14.4.0'
ROOT = Path(__file__).resolve().parents[1]
BUNDLES = [
    'shared/site-assets/prelive.ceosuite.com/wp-content/themes/ceo-suite/js/app.js',
    'shared/site-assets/prelive.ceosuite.com/workwise/wp-content/themes/ceo-suite-workwise/js/app.js',
]

with urlopen(f'https://registry.npmjs.org/swiper/{VERSION}') as response:
    package = json.load(response)
with urlopen(package['dist']['tarball']) as response:
    archive = response.read()
algorithm, expected = package['dist']['integrity'].split('-', 1)
assert algorithm == 'sha512'
assert base64.b64encode(hashlib.sha512(archive).digest()).decode() == expected, 'npm integrity mismatch'
with tarfile.open(fileobj=io.BytesIO(archive), mode='r:gz') as tar:
    upstream = tar.extractfile('package/swiper-bundle.js').read()
    license_text = tar.extractfile('package/LICENSE').read()

# Source maps are development artifacts, not part of this vendored runtime.
payload = re.sub(rb'\n?//# sourceMappingURL=.*?(?:\n|$)', b'\n', upstream).rstrip() + b'\n'
assert payload.startswith(f'/**\n * Swiper {VERSION}\n'.encode())
module = ('\n/* BEGIN PINNED SWIPER */\n' + payload.decode() + '/* END PINNED SWIPER */\n'
          '// Keep existing theme CSS arrows; v12+ otherwise inserts new SVG icons.\n'
          'Swiper.extendDefaults({navigation:{addIcons:false}});\n'
          '// v11 sized slides before subtracting edge offsets. Preserve that theme geometry.\n'
          'const themeUpdateSlides=Swiper.prototype.updateSlides;\n'
          'Swiper.prototype.updateSlides=function(){\n'
          '  const size=this.size;\n'
          '  const offset=value=>typeof value==="function"?value.call(this):value||0;\n'
          '  this.size=size+offset(this.params.slidesOffsetBefore)+offset(this.params.slidesOffsetAfter);\n'
          '  try{return themeUpdateSlides.call(this);}finally{this.size=size;}\n'
          '};\n'
          '// v14 loop mode requires enough physical slides for centered fractional views.\n'
          '// Repeat existing artwork only on the two navigation-only Work Wise hero galleries.\n'
          'Swiper.use(function themeLoopCapacity({swiper,on}){\n'
          '  const syncCopies=()=>requestAnimationFrame(()=>{if(swiper.destroyed)return;swiper.slides?.forEach(slide=>{if(slide.dataset.themeLogicalIndex!==undefined)slide.setAttribute("aria-label",`${Number(slide.dataset.themeLogicalIndex)+1} / ${swiper.themeLogicalCount}`);if(slide.hasAttribute("data-theme-loop-copy")){const active=slide.classList.contains(swiper.params.slideActiveClass);slide.style.visibility=active?"":"hidden";slide.setAttribute("aria-hidden",String(!active));}});});\n'
          '  on("init slideChange loopFix transitionEnd",syncCopies);\n'
          '  on("beforeInit",()=>{\n'
          '    if(!swiper.el.closest(".workwise-space-detail-banner-slider,.workwise-location-detail-banner-slider")||!swiper.params.loop)return;\n'
          '    const originals=[...swiper.slidesEl.children].filter(e=>e.classList.contains("swiper-slide"));\n'
          '    const views=[swiper.params.slidesPerView,...Object.values(swiper.params.breakpoints||{}).map(p=>p.slidesPerView)].filter(v=>typeof v==="number");\n'
          '    const required=Math.ceil(Math.max(...views))*2;\n'
          '    if(originals.length<2||originals.length>=required)return;\n'
          '    swiper.themeLogicalCount=originals.length;originals.forEach((slide,index)=>slide.dataset.themeLogicalIndex=String(index));let count=originals.length;\n'
          '    while(count<required){for(const original of originals){const clone=original.cloneNode(true);clone.removeAttribute("id");clone.dataset.themeLoopCopy="";clone.style.visibility="hidden";clone.setAttribute("aria-hidden","true");clone.querySelectorAll("[id]").forEach(e=>e.removeAttribute("id"));clone.querySelectorAll("a,button,input,select,textarea,[tabindex]").forEach(e=>e.tabIndex=-1);swiper.slidesEl.append(clone);count++;}}\n'
          '  });\n'
          '});\n'
          'window.Swiper = Swiper;\n')
records = []
for name in BUNDLES:
    path = ROOT / name
    source = path.read_bytes().decode('utf8')
    start = source.index('/***/ "./resources/js/_swiper-bundle.min.js":')
    body = source.index('/***/ (() => {', start) + len('/***/ (() => {')
    end = source.index('\n/***/ }),', body)
    updated = source[:body] + module + source[end:]
    assert not re.search(r'Swiper 11\.0\.7|Local security backport', updated)
    path.write_bytes(updated.encode('utf8'))
    records.append({'path': name, 'component': 'Swiper', 'version': VERSION,
                    'sha256': hashlib.sha256(updated.encode()).hexdigest()})

folder = ROOT / 'shared/js/vendor'
css_records = []
for name in [
    'shared/site-assets/prelive.ceosuite.com/wp-content/themes/ceo-suite/css/app.css',
    'shared/site-assets/prelive.ceosuite.com/workwise/wp-content/cache/background-css/2/prelive.ceosuite.com/workwise/wp-content/themes/ceo-suite-workwise/css/app.css',
]:
    path = ROOT / name
    old = path.read_bytes()
    # These are appearance-only legacy rules, not an embedded JavaScript engine.
    updated = old.replace(b'* Swiper 11.0.7', b'* Theme slider appearance (legacy CSS; runtime version pinned separately)')
    without_comments = lambda value: re.sub(rb'/\*.*?\*/', b'', value, flags=re.S)
    assert without_comments(old) == without_comments(updated), 'CSS declarations must stay identical'
    path.write_bytes(updated)
    css_records.append({'path': name, 'declarationsSHA256': hashlib.sha256(without_comments(updated)).hexdigest()})
(folder / 'swiper.LICENSE').write_bytes(license_text)
(folder / 'security-inventory.json').write_text(json.dumps(records, indent=2) + '\n', encoding='utf8')
manifest = {
    'name': 'swiper', 'version': VERSION, 'license': package['license'],
    'source': f'https://github.com/nolimits4web/swiper/tree/v{VERSION}',
    'tarball': package['dist']['tarball'], 'integrity': package['dist']['integrity'],
    'upstreamDistributionSHA256': hashlib.sha256(upstream).hexdigest(),
    'embeddedPayloadSHA256': hashlib.sha256(payload).hexdigest(),
    'compatibility': 'Existing v11 theme CSS retained; navigation.addIcons=false',
    'cssCompatibility': css_records,
}
(folder / 'swiper-version.json').write_text(json.dumps(manifest, indent=2) + '\n', encoding='utf8')
print(f'Installed upstream Swiper {VERSION} into both theme modules; npm SHA-512 integrity verified.')
print('Next: run npm run inventory:vendor, then npm run check:dependencies and slider regression checks.')
