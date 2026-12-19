import json,sys
from pathlib import Path
base=Path('/home/eduards/ebstats/.timeline-work-1871-1890'); d=json.loads(Path(sys.argv[1]).read_text()); y=d['year']; url=d.pop('url'); publication=d.pop('publication'); date=d.pop('date'); page=d.pop('page'); evidence=d.pop('evidence'); author=d.pop('author','autors nav norādīts'); source=f'Latvijas Nacionālās bibliotēkas digitālais krājums: <i>{publication}</i>, {date}, {page}; {author}. <a href="{url}" target="_blank" rel="noopener">Atvērt izdevuma faksimilu (PDF)</a>.'
for key in ('artifact','testimony'):
 d[key]['sourceHtml']=source; d[key]['conf']='verified'
d['artifact'].setdefault('img',''); d['artifact']['contentHtml']=f'<p><a href="{url}" target="_blank" rel="noopener">Apskatīt oriģinālās lappuses attēlu</a></p>'+d['artifact']['contentHtml']
target=base/f'{y}-1.json'; temp=target.with_suffix('.tmp'); temp.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n'); temp.rename(target)
(base/f'{y}-1-research.md').write_text(f'# {y}, group 1\n\n{url}\n\n'+evidence+'\n')
