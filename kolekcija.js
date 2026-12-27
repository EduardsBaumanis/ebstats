/* Kopīgais kods lapām linija-ainavas.html, linija-cilveki.html un linija-bildes.html.
   Dati netiek kopēti: lapas lasa saraksts.md un gadu lapas, tāpēc jauni darbi parādās paši. */
const $=id=>document.getElementById(id);
function make(tag,className,...children){
  const el=document.createElement(tag);
  if(className)el.className=className;
  el.append(...children);
  return el;
}
const plain=text=>text.replace(/\[([^\]]*)\]\((?:[^()\s]|\([^()\s]*\))*\)/g,'$1').replace(/\*\*|`/g,'').trim();

/* Markdown rinda kā teksts ar saitēm; saites veido tikai http(s) adresēm. */
function withLinks(text){
  const out=document.createDocumentFragment();
  let last=0;
  for(const m of text.matchAll(/\[([^\]]*)\]\((https?:\/\/(?:[^()\s]|\([^()\s]*\))*)\)/g)){
    out.append(spaced(text.slice(last,m.index)));
    const a=make('a','',plain(m[1]));
    a.href=m[2];a.target='_blank';a.rel='noopener';
    out.append(a);
    last=m.index+m[0].length;
  }
  out.append(spaced(text.slice(last)));
  return out;
}
/* Kā plain(), bet saglabā atstarpes malās, lai saites nesaplūst ar tekstu. */
const spaced=text=>text.replace(/^(\s*)([\s\S]*?)(\s*)$/,(_,a,b,c)=>a+plain(b)+c);

/* ---------- Lielais skats ---------- */
let shown=[],current=0;
const viewer=make('dialog');
viewer.id='viewer';
viewer.setAttribute('aria-labelledby','viewerTitle');
const barButton=(label,action)=>{
  const b=make('button','',label);
  b.type='button';b.addEventListener('click',action);
  return b;
};
const step=by=>openItem((current+by+shown.length)%shown.length);
const previous=barButton('← Iepriekšējais',()=>step(-1));
const next=barButton('Nākamais →',()=>step(1));
const bigImage=make('img');
const viewerTitle=make('h2');
viewerTitle.id='viewerTitle';
const facts=make('dl');
viewer.append(make('div','bar',previous,next,barButton('Aizvērt',()=>viewer.close())),bigImage,make('div','info',viewerTitle,facts));
viewer.addEventListener('click',e=>{if(e.target===viewer)viewer.close();});
viewer.addEventListener('keydown',e=>{
  if(shown.length<2)return;
  if(e.key==='ArrowLeft')step(-1);
  if(e.key==='ArrowRight')step(1);
});
document.body.append(viewer);
function openItem(index){
  current=index;
  const item=shown[index];
  bigImage.src=item.src;
  bigImage.alt=item.alt;
  viewerTitle.textContent=item.title;
  facts.replaceChildren(...item.facts.flatMap(([name,value])=>[make('dt','',name),make('dd','',value)]));
  previous.hidden=next.hidden=shown.length<2;
  if(!viewer.open)viewer.showModal();
  viewer.scrollTop=0;
}

/* ---------- Ielāde ---------- */
let request;
/* Rāda `key` saturu; ātri velkot slīdni, starpposmus neielādē. */
function load(key,url,render,missing){
  if(request?.key===key)return;
  request?.controller.abort();
  clearTimeout(request?.timer);
  const controller=new AbortController();
  const content=$('content');
  content.setAttribute('aria-busy','true');
  const done=(message,nodes=[])=>{
    if(controller.signal.aborted)return;
    content.replaceChildren(...nodes);
    content.removeAttribute('aria-busy');
    $('status').textContent=message;
  };
  const clear=message=>{shown=[];done(message);};
  request={key,controller,timer:setTimeout(async()=>{
    if(location.protocol==='file:'){
      clear('Saturu nevar ielādēt, atverot lapu ar file://. Atveriet projektu caur lokālu tīmekļa serveri.');
      return;
    }
    try{
      const response=await fetch(url,{signal:controller.signal,cache:'no-cache'});
      if(response.status===404){clear(missing);return;}
      if(!response.ok)throw new Error('servera atbilde '+response.status);
      const text=await response.text();
      if(!controller.signal.aborted)render(text,done);
    }catch(error){
      if(controller.signal.aborted)return;
      console.error(url,error);
      clear('Neizdevās ielādēt datus: '+error.message);
    }
  },120)};
}
/* Pārējās laika līnijas atver tajā pašā gadā. */
function linkPages(year){
  for(const a of document.querySelectorAll('.top nav a')){
    a.search='?year='+year+(previewPalette?'&palette='+paletteNumber:'');
  }
}

/* ---------- Ainavas un cilvēki: 5 gadu posmi no saraksts.md ---------- */
const FACTS=['Autors','Autore','Gads','Tehnika','Attēlotais cilvēks','Kas attēlots','Vieta attēlā','Izšķirtspēja','Avots','Tiesības','Statuss'];
function parseList(markdown){
  const items=[];
  for(const block of markdown.split(/^(?=#{2,3} )/m)){
    const [head,...lines]=block.split('\n');
    const m=head.match(/^### (([a-z]+)-(\d)\.(?:jpe?g|png|webp)) — (.+)/);
    if(!m||/^nav atrasts/i.test(m[4]))continue;
    const fields={};
    let name='';
    for(const line of lines){
      const f=line.match(/^- ([^:]+): (.*)/);
      if(f){name=f[1];fields[name]=f[2];}
      else if(!line.trim()||line.startsWith('- '))name='';
      else if(name)fields[name]+=' '+line.trim();
    }
    items.push({file:m[1],group:m[2],number:+m[3],title:plain(m[4]),fields});
  }
  return items.sort((a,b)=>a.number-b.number);
}
/* „Vārds Uzvārds (dzīves gadi)” bez piezīmēm, kas sarakstā seko aiz tā. */
const shortAuthor=text=>(plain(text).match(/^[^(;]*\([^)]*\d{4}[^)]*\)/)?.[0]||plain(text).split(/;| \(/)[0]).trim();
const shortYear=text=>plain(text).split(/\s*[(;]|, /)[0].trim();

function initCollection(folder,groups){
  initYearSelector(year=>{
    const from=year-year%5,interval=from+'-'+(from+4);
    $('yr').textContent=from+'–'+(from+4);
    const periods=[0,1,2,3,4].map(i=>per(Math.min(from+i,MAXY)));
    $('pd').textContent=[...new Set(periods)].join(' · ');
    $('sl').setAttribute('aria-valuetext',from+'–'+(from+4)+', '+$('pd').textContent);
    linkPages(year);
    const base=encodeURI(folder+'/'+interval)+'/';
    load(interval,base+'saraksts.md',(markdown,done)=>{
      const items=parseList(markdown);
      const style=markdown.match(/^\*\*Valdošais stils:\*\*\s*((?:.+\n?)+)/m);
      const nodes=[];
      if(style)nodes.push(Object.assign(make('p','','Valdošais stils: '+plain(style[1].replace(/\n/g,' ')).replace(/\s*\([^()]*saraksts\.md[^()]*\)/g,'')),{id:'style'}));
      const ordered=[];
      for(const [key,label] of groups){
        const works=items.filter(i=>i.group===key);
        const cards=make('div','cards');
        for(const work of works){
          const author=work.fields.Autors||work.fields.Autore||'autors nav zināms';
          const src=base+work.file,index=ordered.length;
          ordered.push({src,title:work.title,alt:work.title+', '+shortAuthor(author),
            facts:FACTS.filter(f=>work.fields[f]).map(f=>[f,withLinks(work.fields[f])])});
          const img=make('img');
          img.alt='';img.loading='lazy';img.decoding='async';img.src=src;
          const card=make('button','card',make('span','pic',img),make('span','title',work.title),
            make('span','by',shortAuthor(author)),make('span','when',shortYear(work.fields.Gads||'')));
          card.type='button';
          card.addEventListener('click',()=>openItem(index));
          cards.append(card);
        }
        nodes.push(make('section','group',make('h2','',label,make('small','',works.length+' no 5')),cards));
      }
      shown=ordered;
      if(ordered.length)done('',nodes);
      else done(from+'.–'+(from+4)+'. gadam derīgi attēli vēl nav atrasti.');
    },from+'.–'+(from+4)+'. gada posms vēl nav sākts.');
  },1800);
}

/* ---------- Liecību attēli: 3 attēli gadā un liecības no gada lapas ---------- */
const CLASSES=[['I','Latvietis parastais'],['II','Latvietis vidusslānis'],['III','Latvietis 1%']];
function initTestimonies(){
  initYearSelector(year=>{
    linkPages(year);
    const page='laika%20linija/'+year+'.html';
    load(year,page,(html,done)=>{
      const block=new DOMParser().parseFromString(html,'text/html').querySelector('script#cardData[type="application/json"]');
      if(!block)throw new Error('trūkst cardData bloka');
      const testimonies=JSON.parse(block.textContent).testimonies;
      const cards=make('div','cards three');
      const loaded=[];
      shown=loaded;
      CLASSES.forEach(([numeral,label],i)=>{
        const testimony=testimonies[i],n=i+1;
        const has=testimony&&testimony.conf!=='none';
        const quote=has?testimony.excerpt||testimony.caption||'':'Šim gadam liecība nav atrasta.';
        const pic=make('span','pic',has?'Attēls vēl nav izveidots':'');
        const parts=()=>[make('span','numeral',numeral),pic,make('span','title','Liecība Nr.'+n),make('span','quote',quote)];
        const slot=make('div','card',...parts());
        slot.setAttribute('role','group');slot.setAttribute('aria-label',label);
        cards.append(slot);
        if(!has)return;
        const img=make('img');
        img.alt='';
        img.addEventListener('load',()=>{
          pic.replaceChildren(img);
          const more=make('a','','Atvērt '+year+'. gada lapu');
          more.href=page;more.target='_blank';more.rel='noopener';
          const item={n,src:img.src,title:year+'. gads, liecība Nr.'+n,alt:'Mākslīgā intelekta veidota ainava pēc '+year+'. gada liecības Nr.'+n,
            facts:[['Liecība',quote],['Attēls','Veidots ar mākslīgo intelektu pēc liecības; tas nav vēstures avots'],['Pilna liecība',more]]};
          loaded.push(item);
          loaded.sort((a,b)=>a.n-b.n);
          const button=make('button','card',...parts());
          button.type='button';
          button.addEventListener('click',()=>openItem(loaded.indexOf(item)));
          slot.replaceWith(button);
        },{once:true});
        img.src='linija%20bildes/'+year+'-'+n+'.jpg';
      });
      done('',[cards]);
    },year+'. gada lapa vēl nav pievienota.');
  });
}
