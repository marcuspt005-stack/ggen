"""Copy archived UR artwork into the portable website and create its manifest."""
import json
import shutil
from pathlib import Path
from urllib.parse import urljoin

SITE = Path(__file__).resolve().parent
ARCHIVE = SITE.parent

def main():
    rows = json.loads((SITE / 'units.json').read_text('utf-8'))
    meta = json.loads((SITE / 'meta.json').read_text('utf-8'))
    ids = {row[0] for row in rows}
    for path in sorted((ARCHIVE / 'raw/HK/unit').glob('*.json')):
        detail = json.loads(path.read_text('utf-8'))
        if detail['rarity'] != 'UR' or detail['id'] in ids:
            continue
        uid = detail['id']
        stats = {s['name']: s['total'] for s in detail['stats']}
        rows.append([uid, detail['name'], detail['rarity'], detail['role'], uid[1:5], [t['id'] for t in detail['tags']], *[stats[k] for k in ['HP', 'EN', 'Attack', 'Defense', 'Mobility', 'Move']]])
        ids.add(uid)
        for tag in detail['tags']:
            meta['tags'][tag['id']] = tag['name']
        for series in detail['series']:
            meta['series'][str(series['id']).zfill(4)] = series['name']
    (SITE / 'units.json').write_text(json.dumps(rows, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
    (SITE / 'meta.json').write_text(json.dumps(meta, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
    assets = json.loads((ARCHIVE / 'assets-map.json').read_text('utf-8'))
    output = SITE / 'images' / 'units'
    output.mkdir(parents=True, exist_ok=True)
    images = {}
    for row in rows:
        uid, name, rarity = row[:3]
        if rarity != 'UR':
            continue
        detail = json.loads((ARCHIVE / 'raw/HK/unit' / (uid + '.json')).read_text('utf-8'))
        source = ARCHIVE / assets[urljoin('https://ggendb.up.railway.app', detail['portrait'])]
        if not source.is_file():
            raise FileNotFoundError(source)
        destination = output / (uid + source.suffix)
        shutil.copy2(source, destination)
        images[uid] = {'src': 'images/units/' + destination.name, 'name': name}
    (SITE / 'unit-images.js').write_text('window.UNIT_IMAGES = ' + json.dumps(images, ensure_ascii=False, indent=2) + ';\n', encoding='utf-8')
    print(f'Prepared {len(images)} UR unit images')

if __name__ == '__main__':
    main()
