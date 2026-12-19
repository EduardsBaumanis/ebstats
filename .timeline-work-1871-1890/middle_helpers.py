import sys,urllib.request,re,pathlib,subprocess,html,json
D=pathlib.Path('/home/eduards/ebstats/.timeline-work-1871-1890')
def fetch(y,i):
 assert (D/'current-year').read_text().strip()==str(y)
 url=f'https://dom.lndb.lv/data/obj/{i}.html';s=urllib.request.urlopen(url,timeout=30).read().decode();(D/f'{y}-2-catalog.html').write_text(s)
 pdfs=list(dict.fromkeys(re.findall(r'https://dom.lndb.lv/data/obj/file/\d+\.pdf',s)))
 print('RECORD',url);print('PDF',pdfs)
 if pdfs:
  p=D/f'{y}-2-source.pdf';p.write_bytes(urllib.request.urlopen(pdfs[0],timeout=45).read());out=D/f'{y}-2-source.txt';subprocess.run(['pdftotext','-layout',str(p),str(out)],check=True);print(out.read_text()[:7500])
 else:print(html.unescape(re.sub('<[^>]+>',' ',s))[:10000])
def render(y,p=1):
 subprocess.run(['pdftoppm','-f',str(p),'-l',str(p),'-singlefile','-scale-to','1200','-jpeg',str(D/f'{y}-2-source.pdf'),str(D/f'{y}-2-artifact')],check=True)
def write(y,title,source,artifact,caption,testimony,excerpt,note='',img='',conf='verified',test_conf=None,evidence=''):
 data={'year':y,'group':2,'artifact':{'title':title,'sourceHtml':source,'contentHtml':artifact,'note':note,'conf':conf,'img':img,'caption':caption},'testimony':{'title':title,'sourceHtml':source,'contentHtml':testimony,'note':note,'conf':test_conf or conf,'excerpt':excerpt}}
 p=D/f'{y}-2.json.tmp';p.write_text(json.dumps(data,ensure_ascii=False,indent=2));p.replace(D/f'{y}-2.json')
 (D/f'{y}-2-research.md').write_text(evidence)
if __name__=='__main__':fetch(*sys.argv[1:3])
