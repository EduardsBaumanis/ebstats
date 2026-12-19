import json
import re
import subprocess
from pathlib import Path
from urllib.parse import parse_qs, urlsplit, urlunsplit
import requests
from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parent.parent
WORK = Path(__file__).resolve().parent
for year in range(1871, 1874):
    path = ROOT / f'laika linija/{year}.html'
    original = path.read_text()
    soup = BeautifulSoup(original, 'html.parser')
    block = soup.select_one('#cardData')
    data = json.loads(block.string)
    updated = original
    for group in range(1, 4):
        item = soup.select_one(f'#artifact-{group}')
        content = item.select_one('.content')
        if content.select('img'):
            continue
        href = content.select_one('a[href]')['href']
        url = urlsplit(href)
        assert url.scheme == 'https' and url.hostname in {'dom.lndb.lv', 'dspace.ut.ee', 'upload.wikimedia.org'}
        number = int(parse_qs(url.fragment).get('page', ['1'])[0])
        pdf = WORK / f'{year}-{group}-image-source.pdf'
        if not pdf.exists():
            try:
                response = requests.get(urlunsplit(url._replace(fragment='')), timeout=120, headers={'User-Agent': 'Mozilla/5.0'})
                response.raise_for_status()
                assert response.content.startswith(b'%PDF')
                pdf.write_bytes(response.content)
            except (requests.RequestException, AssertionError) as error:
                print(f'{year}-{group}: retained source link; download failed: {error}', flush=True)
                continue
        image_dir = ROOT / 'laika linija/atteli'
        image_dir.mkdir(exist_ok=True)
        image_base = image_dir / f'{year}-{group}'
        subprocess.run(['pdftoppm', '-f', str(number), '-l', str(number), '-singlefile', '-scale-to', '1200', '-jpeg', str(pdf), str(image_base)], check=True, capture_output=True)
        image = f'<img src="atteli/{year}-{group}.jpg" alt="{year}. gada avota lappuses faksimils" loading="lazy">'
        pattern = rf'(<section class="item" id="artifact-{group}">.*?<div class="content">)'
        updated, count = re.subn(pattern, lambda m: m[1]+image, updated, count=1, flags=re.S)
        assert count == 1
        data['artifacts'][group-1]['img'] = f'laika%20linija/atteli/{year}-{group}.jpg'
        print(f'{year}-{group}: rendered PDF page {number}; {image_base.with_suffix(".jpg").stat().st_size} bytes', flush=True)
    updated = re.sub(r'(<script type="application/json" id="cardData">).*?(</script>)', lambda m: m[1]+'\n'+json.dumps(data, ensure_ascii=False, indent=2)+'\n'+m[2], updated, flags=re.S)
    path.write_text(updated)
