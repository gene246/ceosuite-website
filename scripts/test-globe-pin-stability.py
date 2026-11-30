"""Pins stay on their coordinates through previews and directory changes."""
import os
from playwright.sync_api import sync_playwright
base = os.environ.get('TEST_BASE_URL', 'http://127.0.0.1:8080').rstrip('/')
with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={'width': 1440, 'height': 960})
    page.goto(base + '/ceosuite/', wait_until='networkidle')
    page.locator('.atlas-map').scroll_into_view_if_needed()
    result = page.evaluate('''async () => {
      const {cities} = await import('/shared/js/office-globe-data.js');
      const map = document.querySelector('.atlas-map');
      const rad = Math.PI / 180;
      let samples = 0, previews = new Set(), maxError = 0, minVisible = Infinity;
      const started = performance.now();
      while (performance.now() - started < 9000) {
        await new Promise(requestAnimationFrame);
        const yaw = Number(map.dataset.yaw), pitch = Number(map.dataset.pitch);
        const pins = map.querySelectorAll('.atlas-pin:not([hidden])');
        minVisible = Math.min(minVisible,pins.length);
        for (const pin of pins) {
          const city = cities.find(c => pin.getAttribute('aria-label') === c.name + ' Offices');
          if (!city) continue;
          const cl = Math.cos(city.lat * rad), x = cl * Math.cos(city.lon * rad);
          const y = Math.sin(city.lat * rad), z = cl * Math.sin(city.lon * rad);
          const forward = x * Math.cos(yaw) + z * Math.sin(yaw);
          const u = .5 + .47 * (z * Math.cos(yaw) - x * Math.sin(yaw));
          const v = .5 - .47 * (y * Math.cos(pitch) - forward * Math.sin(pitch));
          maxError = Math.max(maxError, Math.abs(parseFloat(pin.style.left) / 100 - u) * map.clientWidth, Math.abs(parseFloat(pin.style.top) - v * map.clientWidth));
          if (pin.classList.contains('atlas-pin-preview')) previews.add(city.name);
          samples++;
        }
      }
      return {samples, previews: previews.size, maxError, minVisible};
    }''')
    assert result['samples'] > 100 and result['previews'] >= 2, result
    assert result['maxError'] < .1 and result['minVisible'] > 0, result
    page.emulate_media(reduced_motion='reduce')
    result = page.evaluate('''async () => {
      const {directory} = await import('/shared/js/location-directory.js');
      const {mountGlobe} = await import('/shared/js/office-globe.js');
      const anchor = document.createElement('div'); document.body.append(anchor);
      const office = directory.find(o => o.city === 'Singapore');
      const saved = directory.slice();
      const counts = [];
      for (const entries of [[office], [{...office, name:'Edited office', lat:1.4, lon:103.9}], []]) {
        directory.splice(0, directory.length, ...entries);
        const dispose = mountGlobe(anchor, 'ceosuite', '/ceosuite/');
        counts.push(anchor.nextElementSibling.querySelectorAll('.atlas-pin').length);
        if (entries.length && !anchor.nextElementSibling.textContent.includes(entries[0].name)) throw Error('Stale office name');
        dispose();
      }
      directory.splice(0, directory.length, ...saved); anchor.remove();
      return counts;
    }''')
    assert result == [1, 1, 0], result
    print('PASS geographic anchors during previews and added edited removed directory entries')
    browser.close()
