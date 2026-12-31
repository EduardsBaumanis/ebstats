'use strict';
const $ = id => document.getElementById(id);
const svg = (parent, tag, attrs) => {
  const node=document.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const [key,value] of Object.entries(attrs)) node.setAttribute(key,value);
  parent.append(node);
  return node;
};
const params=new URLSearchParams(location.search);
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
const start=1817, end=1904;
let year=clamp(parseInt(params.get('year'),10)||1898,start,end);
let timer, zoom=1, left=0, topY=0;
const W=1672,H=941;

// Coordinates in the physical base plate, with label placement and zoom tier.
const towns={
  ventspils:['Ventspils','Windau',292,317,'E'],
  liepaja:['Liepāja','Libau',171,622,'E'],
  kuldiga:['Kuldīga','Goldingen',363,473,'E'],
  talsi:['Talsi','Talsen',480,336,'N',1],
  tukums:['Tukums','Tuckum',593,479,'S',1],
  jelgava:['Jelgava','Mitau',699,594,'E'],
  bauska:['Bauska','Bauske',792,682,'S',1],
  riga:['Rīga','Riga',777,482,'E'],
  cesis:['Cēsis','Wenden',1004,356,'E'],
  valmiera:['Valmiera','Wolmar',1020,268,'W',1],
  valka:['Valka','Walk',1144,180,'N'],
  rezekne:['Rēzekne','Rositten',1413,623,'W'],
  ludza:['Ludza','Ludsen',1495,616,'N',1],
  daugavpils:['Daugavpils','Dünaburg',1254,851,'E'],
  jekabpils:['Jēkabpils','Jakobstadt',1104,643,'S'],
  krustpils:['Krustpils','Kreuzburg',1117,626,'N',2],
  aizpute:['Aizpute','Hasenpoth',299,549,'W',2],
  limbazi:['Limbaži','Lemsal',909,294,'S',2],
  sigulda:['Sigulda','Segewold',927,419,'E',2],
  rujiena:['Rūjiena','Rujen',995,118,'S',2],
  lamini:['Lamiņi','Lievenhof',555,438,'W',2],
  gulbene:['Gulbene','Schwanenburg',1308,406,'E',2],
  aluksne:['Alūksne','Marienburg',1340,269,'E',1],
  smiltene:['Smiltene','Smilten',1163,354,'N',2],
  dobele:['Dobele','Doblen',611,611,'N',2],
  piebalga:['Vecpiebalga','Alt-Pebalg',1155,428,'S',2],
  kemeri:['Ķemeri','Kemmern',659,479,'N',2],
  plavinas:['Pļaviņas','Stockmannshof',1098,587,'N',2]
};
let selected=Object.hasOwn(towns,params.get('place'))?params.get('place'):'riga';
const mentionYears=Object.fromEntries(Object.keys(towns).map(id=>[id,[]]));
for(const [y,[,articles]] of Object.entries(atlasYears)){
  for(const id of new Set(articles.flatMap(item=>item[1])))mentionYears[id].push(+y);
}
// Opening year, section, linked map places, simplified alignment.
// Source: Latvijas dzelzceļa vēstures muzejs (see Avoti).
const lines=[
  [1860,'Rītupe – Daugavpils','rezekne daugavpils','M1672 300L1538 366 1474 463 1426 517 1413 623 1360 712 1300 767 1254 851'],
  [1861,'Rīga – Daugavpils','riga plavinas krustpils daugavpils','M777 482L845 503 904 540 965 579 1030 582 1098 587 1117 626 1189 673 1200 723 1230 759 1244 817 1254 851'],
  [1862,'Daugavpils – Zemgale','daugavpils','M1254 851L1225 900 1208 941'],
  [1866,'Daugavpils – Indra','daugavpils','M1254 851L1320 814 1418 801 1540 790 1641 811'],
  [1868,'Torņkalns – Jelgava','riga jelgava','M762 496L718 551 699 594'],
  [1871,'Liepāja – Kaišadore','liepaja','M171 622L203 620 253 657 302 663 359 688 409 703 435 713 514 763 617 849 706 899 737 941'],
  [1872,'Rīgas dzelzceļa tilts','riga','M777 482L762 496'],
  [1873,'Jelgava – Mažeiķi','jelgava','M699 594L647 628 588 655 517 686 435 713'],
  [1873,'Radvilišķi – Grīva','daugavpils','M706 899L873 910 1043 860 1161 832 1238 872'],
  [1877,'Rīga – Tukums','riga kemeri tukums','M762 496L715 490 675 494 659 479 593 479'],
  [1889,'Rīga – Valka','riga sigulda cesis valmiera valka','M777 482L841 452 927 419 1004 356 1020 268 1080 226 1144 180'],
  [1897,'Valka – Rūjiena – Ipiķi','valka rujiena','M1144 180L1086 174 1031 129 995 118 966 77 958 26'],
  [1900,'Liepāja – Aizpute','liepaja aizpute','M171 622L204 578 249 568 299 549'],
  [1901,'Tukums – Ventspils','tukums ventspils','M593 479L553 441 485 410 415 382 337 361 292 317'],
  [1901,'Krustpils – Zilupe','krustpils rezekne ludza','M1117 626L1219 634 1300 633 1413 623 1495 616 1570 634 1628 657'],
  [1903,'Valka – Pļaviņas','valka aluksne gulbene plavinas','M1144 180L1244 214 1299 250 1340 269 1320 325 1308 406 1232 463 1177 522 1098 587'],
  [1904,'Tukums – Jelgava – Krustpils','tukums jelgava krustpils','M593 479L631 550 699 594 827 621 949 629 1054 619 1117 626']
].map(([since,name,ids,d])=>{
  const group=svg($('routes'),'g',{});
  svg(group,'title',{}).textContent=name+' · '+since;
  const path=svg(group,'path',{d,class:'track'});
  svg(group,'path',{d,class:'track ties'});
  return {since,name,ids:ids.split(' '),group,path};
});
for(let x=85;x<W;x+=215) svg($('grid'),'path',{d:'M'+x+' 0v941'});
for(let y=40;y<H;y+=170) svg($('grid'),'path',{d:'M0 '+y+'h1672'});
const pins={};
for(const [id,[name,alias,x,y]] of Object.entries(towns).sort((a,b)=>a[1][0].localeCompare(b[1][0],'lv'))){
  $('city').add(new Option(name,id));
  const g=svg($('places'),'g',{class:'site',role:'button',tabindex:0,'aria-label':name});
  svg(g,'title',{}).textContent=name+' · '+alias;
  svg(g,'circle',{r:24,fill:'transparent'});
  svg(g,'circle',{class:'halo',r:18});
  svg(g,'circle',{class:'ring',r:13,fill:'none'});
  svg(g,'circle',{class:'pin',r:id==='riga'?9:7});
  const label=svg(g,'text',{});
  g.onkeydown=e=>{
    if(e.key==='Enter'||e.key===' '){e.preventDefault();selectSite(id)}
  };
  g.onclick=()=>{if(!dragged) selectSite(id)};
  pins[id]={g,label,x,y};
}
const ticks=[1817,1830,1840,1850,1860,1870,1880,1890,1904];
for(let y=start;y<=end;y++){
  const mark=document.createElement('i');
  mark.style.left=(y-start)*100/(end-start)+'%';
  $('ticks').append(mark);
  if(!ticks.includes(y)) continue;
  mark.className='big';
  const btn=document.createElement('button');
  btn.style.left=mark.style.left;
  btn.textContent=y;
  if([1817,1840,1860,1880,1904].includes(y))btn.className='keep';
  btn.onclick=()=>go(y);
  $('years').append(btn);
}

function drawMap(){
  const view=$('map');
  left=clamp(left,0,W-W/zoom);
  topY=clamp(topY,0,H-H/zoom);
  view.setAttribute('viewBox',[left,topY,W/zoom,H/zoom].join(' '));
  $('plus').disabled=zoom>=4;
  $('minus').disabled=zoom<=1;
  $('routes').style.display=$('rail').checked?'':'none';
  $('borders').style.display=$('boundary').checked?'':'none';
  const mentions=new Set(atlasYears[year][1].flatMap(item=>item[1]));
  const width=view.clientWidth*zoom;
  const size=clamp(970/width,.45,1.9);
  for(const [id,{g,label,x,y}] of Object.entries(pins)){
    const [name,alias,,,dir,tier=0]=towns[id];
    const active=selected===id, mentioned=$('events').checked&&mentions.has(id);
    const visible=active||mentioned||tier===0||width>=(tier===1?650:1420);
    g.style.display=visible?'':'none';
    g.classList.toggle('active',active);
    g.classList.toggle('mentioned',mentioned);
    g.classList.toggle('small',tier>0);
    g.setAttribute('aria-pressed',active);
    g.setAttribute('transform','translate('+x+' '+y+') scale('+size+')');
    label.textContent=$('german').checked?alias:name;
    label.setAttribute('text-anchor',dir==='N'||dir==='S'?'middle':dir==='W'?'end':'start');
    label.setAttribute('x',dir==='W'?-17:dir==='E'?17:0);
    label.setAttribute('y',dir==='N'?-25:dir==='S'?25:0);
  }
  // Favor the selected name and current testimony sites at small scales.
  const occupied=[];
  const weight=p=>p.g.classList.contains('active')?2:p.g.classList.contains('mentioned')?1:0;
  for(const p of Object.values(pins).sort((a,b)=>weight(b)-weight(a))){
    if(p.g.style.display)continue;
    p.label.style.visibility='visible';
    const b=p.label.getBBox();
    const x=p.x+b.x*size,y=p.y+b.y*size,w=b.width*size,h=b.height*size;
    const crowded=occupied.some(r=>r.x<x+w+6&&r.y<y+h+5&&x<r.x+r.w+6&&y<r.y+r.h+5);
    if(crowded&&weight(p)<2)p.label.style.visibility='hidden';
    else occupied.push({x,y,w,h});
  }
}
function selectSite(id){
  stop();
  selected=id;
  if(zoom>1){
    left=pins[id].x-W/zoom/2;
    topY=pins[id].y-H/zoom/2;
  }
  render();
}
function render(){
  const [chapter,articles]=atlasYears[year];
  const [name,alias]=towns[selected];
  $('year').textContent=year;
  $('slider').value=year;
  $('ticks').style.setProperty('--progress',((year-start)*100/(end-start))+'%');
  $('prev').disabled=year===start;
  $('next').disabled=year===end;
  $('back').href='linija.html?year='+year;
  $('city').value=selected;
  $('subtitle').textContent=alias+' · '+year+'. gads';
  const related=lines.filter(line=>line.ids.includes(selected));
  const open=related.filter(line=>line.since<=year);
  for(const line of lines){
    line.group.style.display=year>=line.since?'':'none';
    line.path.classList.toggle('lit',line.ids.includes(selected));
  }
  const con=$('connections');
  con.replaceChildren();
  const next=related.find(l=>l.since>year);
  const recent=open.slice(-3);
  const intro=document.createElement('p');
  intro.textContent=open.length?'Jaunākie dzelzceļa savienojumi':next?'Pirmais savienojums vēl priekšā':'Kartē šai vietai nav atzīmēta dzelzceļa līnija.';
  con.append(intro);
  for(const line of [...recent,...(next?[next]:[])]){
    const btn=document.createElement('button');
    const yr=document.createElement('b'),title=document.createElement('span');
    yr.textContent=line.since;
    title.textContent=line.name+(line===next?' →':'');
    btn.append(yr,title);
    btn.title='Skatīt '+line.since+'. gadu';
    btn.onclick=()=>go(line.since);
    con.append(btn);
  }
  const years=mentionYears[selected];
  const earlier=years.findLast(y=>y<year),later=years.find(y=>y>year);
  $('visits').hidden=!earlier&&!later;
  for(const [id,y] of [['earlier',earlier],['later',later]]){
    const btn=$(id);
    btn.hidden=!y;
    if(!y)continue;
    btn.textContent=id==='earlier'?'‹ '+y:y+' ›';
    btn.setAttribute('aria-label',name+' · '+y+'. gada liecības');
    btn.onclick=()=>go(y);
  }
  $('heading').textContent=year+'. gada liecības';
  $('articles').replaceChildren();
  articles.forEach(([title,ids,fragment],i)=>{
    const row=document.createElement('div'),num=document.createElement('small'),box=document.createElement('div'),link=document.createElement('a');
    row.className='article';
    num.textContent=['I','II','III'][i];
    link.textContent=title;
    link.href='laika%20linija/'+year+'.html#:~:text='+encodeURIComponent(fragment);
    box.append(link);
    for(const id of ids){
      if(!towns[id])continue;
      const btn=document.createElement('button');
      btn.textContent='◎ '+towns[id][0];
      btn.onclick=()=>selectSite(id);
      box.append(btn);
    }
    row.append(num,box);$('articles').append(row);
  });
  $('story').textContent='Upmaļu stāsts · '+chapter+' ↗';
  $('story').href='story/'+year+'.html';
  const last=lines.filter(l=>l.since<=year).at(-1);
  $('summary').textContent=!$('rail').checked?'Dzelzceļa slānis paslēpts':last?
    'Pēdējās izmaiņas · '+last.since+' · '+lines.filter(l=>l.since===last.since).map(l=>l.name).join(' / '):
    'Pirmā dzelzceļa līnija kartē parādīsies 1860. gadā.';
  drawMap();
  if(location.protocol!=='file:')history.replaceState(null,'','?year='+year+'&place='+selected);
}
function stop(){
  clearInterval(timer);timer=null;
  $('play').querySelector('path').setAttribute('d','M6 3L21 12L6 21Z');
  $('play').setAttribute('aria-label','Atskaņot');$('play').title='Atskaņot';
}
function go(y){stop();year=clamp(y,start,end);render()}
$('slider').oninput=e=>go(+e.target.value);
$('prev').onclick=()=>go(year-1);
$('next').onclick=()=>go(year+1);
$('city').onchange=e=>selectSite(e.target.value);
for(const id of ['events','rail','boundary','german'])$(id).onchange=render;
$('play').onclick=()=>{
  if(timer)return stop();
  if(year===end){year=start;render()}
  $('play').querySelector('path').setAttribute('d','M5 4H10V20H5ZM14 4H19V20H14Z');
  $('play').setAttribute('aria-label','Pauze');$('play').title='Pauze';
  timer=setInterval(()=>{year++;render();if(year===end)stop()},1250);
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});

const viewport=$('viewport');
function magnify(factor,x=.5,y=.5){
  const old=zoom;
  zoom=clamp(zoom*factor,1,4);
  left+=x*W*(1/old-1/zoom);topY+=y*H*(1/old-1/zoom);
  drawMap();
}
$('plus').onclick=()=>magnify(1.45);
$('minus').onclick=()=>magnify(1/1.45);
$('reset').onclick=()=>{zoom=1;drawMap()};
viewport.addEventListener('wheel',e=>{
  if(e.ctrlKey)return;
  e.preventDefault();
  const r=viewport.getBoundingClientRect();
  magnify(e.deltaY<0?1.18:1/1.18,(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);
},{passive:false});
let drag=null,dragged=false;
viewport.onpointerdown=e=>{
  if(e.button||e.target.closest('button'))return;
  dragged=false;
  drag={x:e.clientX,y:e.clientY,left,topY};
};
viewport.onpointermove=e=>{
  if(!drag||zoom===1)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!dragged&&Math.hypot(dx,dy)<5)return;
  dragged=true;
  viewport.setPointerCapture(e.pointerId);
  left=drag.left-dx*W/(viewport.clientWidth*zoom);
  topY=drag.topY-dy*H/(viewport.clientHeight*zoom);
  drawMap();
};
window.addEventListener('pointerup',()=>drag=null);
window.addEventListener('pointercancel',()=>drag=null);
viewport.onkeydown=e=>{
  if(e.key==='+'||e.key==='=')magnify(1.45);
  else if(e.key==='-')magnify(1/1.45);
  else if(e.key==='0')magnify(.1);
  else if(e.key==='ArrowRight')left+=90/zoom;
  else if(e.key==='ArrowLeft')left-=90/zoom;
  else if(e.key==='ArrowUp')topY-=90/zoom;
  else if(e.key==='ArrowDown')topY+=90/zoom;
  else return;
  drawMap();e.preventDefault();
};
new ResizeObserver(drawMap).observe(viewport);
const plates=[
  ['1800–1904 · West-Russland','galvenā%20karte/index.html','Hans Fischer, West-Russland (1898) un laikposmu rekonstrukcijas.'],
  ['1834 · Guberņas','video/openai-karte-1834.jpg','Guberņu robežas. Ilustrācija pēc 1834. gada kartes.'],
  ['1859 · Ainava','video/openai-karte-1859.jpg','Latviešu zemes vasarā. Ilustrācija pēc 1859. gada kartes.'],
  ['1893 · Dzelzceļi','video/openai-karte-1893.jpg','Dzelzceļš ziemā. Ilustrācija pēc 1893. gada kartes.']
];
function showPlate(i){
  const [,path,caption]=plates[i];
  $('original').hidden=i!==0;
  $('plate').hidden=i===0;
  if(i===0){
    if(!$('original').hasAttribute('src'))$('original').src=path;
  }else{
    $('scan').src=path;
    $('scan').alt=caption;
  }
  $('full').href=path;
  $('caption').textContent=caption;
  $('scan').className='';
  Array.from($('chooser').children).forEach((btn,index)=>btn.setAttribute('aria-pressed',i===index));
}
plates.forEach(([name],i)=>{
  const btn=document.createElement('button');btn.textContent=name;
  btn.onclick=()=>showPlate(i);$('chooser').append(btn);
});
$('scan').onclick=e=>{
  const x=e.offsetX/e.target.clientWidth,y=e.offsetY/e.target.clientHeight;
  e.target.classList.toggle('large');
  const box=$('plate');
  box.scrollTo(x*e.target.clientWidth-box.clientWidth/2,y*e.target.clientHeight-box.clientHeight/2);
};
function openDialog(isGallery){
  stop();
  $('modalTitle').textContent=isGallery?'Kartes un oriģināls':'Par karti un avotiem';
  $('sources').hidden=isGallery;
  $('gallery').hidden=!isGallery;
  if(isGallery)showPlate(0);
  $('dialog').showModal();
}
$('sheets').onclick=()=>openDialog(true);
$('dialog').onclose=()=>$('original').removeAttribute('src');
$('info').onclick=()=>openDialog(false);
render();
