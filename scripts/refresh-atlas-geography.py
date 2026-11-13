"""Refresh cached administrative map outlines; never geocode visitors at runtime.

OpenStreetMap data, ODbL: https://www.openstreetmap.org/copyright
Nominatim is queried sequentially, with a delay and a disk cache.
"""
import json
import time
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT / 'shared' / 'data' / 'atlas-geography.json'
QUERIES = {
    'Singapore': 'Singapore', 'Seoul': 'Seoul, South Korea',
    'Hong Kong': 'Hong Kong', 'Jakarta': 'Jakarta, Indonesia',
    'Manila': 'Metro Manila, Philippines', 'Kuala Lumpur': 'Kuala Lumpur, Malaysia',
    'Hanoi': 'Hanoi, Vietnam', 'Ho Chi Minh City': 'Ho Chi Minh City, Vietnam',
    'Bangkok': 'Bangkok, Thailand', 'Hangzhou': 'Hangzhou, Zhejiang, China',
    'Shanghai': 'Shanghai, China', 'Beijing': 'Beijing, China',
}

if __name__ == '__main__':
    data = json.loads(CACHE.read_text(encoding='utf-8')) if CACHE.exists() else {}
    CACHE.parent.mkdir(exist_ok=True)
    for name, query in QUERIES.items():
        if name in data:
            continue
        params = urllib.parse.urlencode(dict(q=query, format='jsonv2', polygon_geojson=1, polygon_threshold=0.002, limit=5))
        req = urllib.request.Request('https://nominatim.openstreetmap.org/search?' + params, headers={'User-Agent': 'CEO-SUITE-local-atlas-data/1.0 (website development)'})
        with urllib.request.urlopen(req, timeout=30) as response:
            rows = json.load(response)
        row = next((r for r in rows if r['geojson']['type'] in ['Polygon', 'MultiPolygon'] and r.get('category') == 'boundary'), None)
        if not row:
            raise ValueError(f'No administrative boundary for {name}')
        data[name] = dict(bounds=[float(n) for n in row['boundingbox']], geometry=row['geojson'], osmType=row['osm_type'], osmId=row['osm_id'], source='https://www.openstreetmap.org/' + row['osm_type'] + '/' + str(row['osm_id']))
        CACHE.write_text(json.dumps(data, separators=(',', ':')), encoding='utf-8')
        print(name, data[name]['bounds'], flush=True)
        time.sleep(1.2)
