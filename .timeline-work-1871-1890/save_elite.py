import json,pathlib,html,sys
p=pathlib.Path('/home/eduards/ebstats/.timeline-work-1871-1890')
def save(d):
 y=d['year']; url=d['url']; title=d['title']; src=d['source']+' <a href="'+html.escape(url,quote=True)+'" target="_blank" rel="noopener">Skatīt digitalizēto pirmavotu</a>.'; conf=d.get('conf','verified'); link='<p><a href="'+html.escape(url,quote=True)+'" target="_blank" rel="noopener">Atvērt vēsturiskās lapas attēlu</a>.</p>'
 out={'year':y,'group':3,'artifact':{'title':d.get('artifact_title',title+' — iespieddarba lappuse'),'sourceHtml':src,'contentHtml':link+'<p>'+d['artifact_text']+'</p>','note':d.get('artifact_note','Pārbaudīts datējums un digitalizētās lappuses attēls. Apzīmējums “1%” ir tematisks un nenorāda autora etnisko piederību vai izmērītu turīguma procentili.'),'conf':conf,'img':'','caption':d['caption']},'testimony':{'title':title,'sourceHtml':src,'contentHtml':'<p>'+d['text']+'</p>','note':d.get('note','Pārstāsts latviešu valodā no vācu oriģināla, nevis tiešs citāts. Teksts pārbaudīts skenējumā. Šis ir publicēts vēstījums par varas institūcijām, nevis visu iedzīvotāju viedoklis.'),'conf':conf,'excerpt':d['excerpt']}}
 dest=p/f'{y}-3.json'; tmp=p/f'{y}-3.tmp'; tmp.write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n'); (p/f'{y}-3-research.md').write_text(d['research']+'\n'); tmp.rename(dest)
if __name__=='__main__':save(json.load(sys.stdin))
