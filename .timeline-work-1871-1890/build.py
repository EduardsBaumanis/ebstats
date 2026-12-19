import html
import json
import shutil
import sys
import time
from pathlib import Path
from bs4 import BeautifulSoup

WORK = Path(__file__).resolve().parent
ROOT = WORK.parent
TEMPLATE = (ROOT / 'laika linija/1873.html').read_text()
LABELS = ['Latvietis parastais', 'Latvietis vidusslānis', 'Latvietis 1%']
STATUS = {'verified': 'verificēts', 'unverified': 'atrasts, bet nepārbaudīts', 'none': 'avots nav atrasts'}

def build(year):
    groups = [json.loads((WORK / f'{year}-{group}.json').read_text()) for group in range(1, 4)]
    cards = {'year': year, 'artifacts': [], 'testimonies': []}
    sections = []
    for kind, plural, heading in [('artifact', 'artifacts', 'Artefakti'), ('testimony', 'testimonies', 'Liecības')]:
        sections.append(f'<h2 class="section">{heading}</h2>')
        for group, data in enumerate(groups, 1):
            assert data['year'] == year and data['group'] == group
            item = data[kind]
            assert item['conf'] in STATUS
            assert all(isinstance(item.get(key), str) and item[key].strip() for key in ['title', 'sourceHtml', 'contentHtml', 'note'])
            source = BeautifulSoup(item['sourceHtml'], 'html.parser')
            if item['conf'] != 'none':
                assert source.select('a[href]'), f'{year}/{group}/{kind}: missing source link'
            for link in source.select('a[href]'):
                assert link['href'].startswith(('https://', 'http://'))
            content = BeautifulSoup(item['contentHtml'], 'html.parser')
            if kind == 'artifact' and item['conf'] != 'none':
                assert content.select('img[src], a[href]'), f'{year}/{group}: artifact needs image or viewer link'
            assert not content.select('script, iframe')
            content_html = item['contentHtml']
            if kind == 'artifact':
                card = {key: item[key] for key in ['img', 'caption', 'conf']}
                jpg = WORK / f'{year}-{group}-artifact.jpg'
                if jpg.exists():
                    destination = ROOT / f'laika linija/atteli/{year}-{group}.jpg'
                    destination.parent.mkdir(exist_ok=True)
                    shutil.copyfile(jpg, destination)
                    card['img'] = f'laika%20linija/atteli/{year}-{group}.jpg'
                    content_html = f'<img src="atteli/{year}-{group}.jpg" alt="{html.escape(item["title"], quote=True)} — {year}. gada avota attēls" loading="lazy">' + content_html
                cards[plural].append(card)
            else:
                cards[plural].append({key: item[key] for key in ['excerpt', 'conf']})
            title = 'Artefakts' if kind == 'artifact' else 'Liecība'
            css = 'missing' if item['conf'] == 'none' else item['conf']
            sections.append(f'''<section class="item" id="{kind}-{group}">
<h3>{title} Nr.{group} — {LABELS[group-1]}: {html.escape(item['title'])}</h3>
<div class="source"><span class="lbl">Avots</span>{item['sourceHtml']}</div>
<div class="content">{content_html}</div>
<div class="caveat">{html.escape(item['note'])}</div>
<span class="conf {css}">{STATUS[item['conf']]}</span>
</section>''')
    data = json.dumps(cards, ensure_ascii=False, indent=2).replace('</', '<\\/')
    header = TEMPLATE.split('<h2 class="section">')[0].replace('1873. gads', f'{year}. gads')
    page = header + '\n'.join(sections) + '\n</main>\n<script type="application/json" id="cardData">\n' + data + '\n</script>\n</body>\n</html>\n'
    soup = BeautifulSoup(page, 'html.parser')
    assert len(soup.select('section.item')) == 6
    assert [h.text for h in soup.select('h2.section')] == ['Artefakti', 'Liecības']
    assert json.loads(soup.select_one('#cardData').string) == cards
    for item in soup.select('section.item'):
        children = [child for child in item.children if getattr(child, 'name', None)]
        assert [child.get('class') for child in children[1:3]] == [['source'], ['content']]
    path = ROOT / f'laika linija/{year}.html'
    path.write_text(page)
    counts = {status: sum(x['conf'] == status for kind in ['artifacts', 'testimonies'] for x in cards[kind]) for status in STATUS}
    print(f'{path.name}: six sections, valid cardData; {counts}', flush=True)

def advance():
    for year in range(1874, 1891):
        if (ROOT / f'laika linija/{year}.html').exists():
            continue
        (WORK / 'current-year').write_text(str(year))
        while True:
            try:
                inputs = [WORK / f'{year}-{group}.json' for group in range(1, 4)]
                if all(p.exists() for p in inputs):
                    for path in inputs:
                        json.loads(path.read_text())
                    break
            except json.JSONDecodeError:
                pass
            time.sleep(2)
        build(year)
    (WORK / 'current-year').write_text('DONE')

if __name__ == '__main__':
    if sys.argv[1:] == ['--advance']:
        advance()
    else:
        for arg in sys.argv[1:]:
            build(int(arg))
