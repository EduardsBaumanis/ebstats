/* Kopīgie dati, periodi un gada izvēle abām lapām. */
const SERF=1817,ANCIENT=800,MAXY=2026;
const A={
L:[[800,140],[1200,190],[1550,230],[1625,140],[1700,280],[1711,120],[1750,300],[1800,460],[1850,800],[1897,1318],[1914,1550],[1917,1150],[1920,1160],[1925,1354],[1930,1395],[1935,1473],[1940,1480],[1944,1400],[1946,1260],[1950,1275],[1959,1298],[1970,1342],[1979,1344],[1989,1388],[2000,1371],[2011,1285],[2021,1187],[2022,1182],[2023,1176],[2026,1177]],
O:[[800,5],[1800,5],[1897,120],[1914,160],[1917,500],[1920,260],[1926,151],[1939,127],[1959,102],[1970,88],[1979,95],[1989,71],[1992,50],[2002,30],[2010,19],[2021,9],[2026,8]],
W:[[800,0],[1800,0],[1880,2],[1897,5],[1914,30],[1935,40],[1944,40],[1946,170],[1950,165],[1959,163],[1970,155],[1989,140],[2000,160],[2011,300],[2021,330],[2026,330]],
N:[[800,20],[1200,30],[1550,60],[1625,50],[1700,90],[1711,40],[1750,100],[1800,131],[1863,298],[1897,611],[1914,1002],[1917,700],[1920,436],[1925,491],[1930,505],[1935,478],[1939,430],[1943,300],[1946,350],[1950,668],[1959,782],[1970,1010],[1979,1159],[1989,1279],[2000,1006],[2011,785],[2021,706],[2022,694],[2023,707],[2025,682],[2026,668]]};
/* Latvijas iedzīvotāju etniskais sastāvs, % no kopējā iedzīvotāju skaita, pēc tautas skaitīšanām
   (avots: Wikipedia — "Demographics of Latvia", sk. Avoti sadaļu). 2021. gada vērtība turēta
   nemainīga līdz 2026. gadam, jo jaunāki pilna etniskā sastāva dati nav publiski apkopoti. */
const ETH={
ru:[[1897,7.9],[1925,10.5],[1935,10.6],[1959,26.6],[1970,29.8],[1979,32.8],[1989,34.0],[2000,29.6],[2011,26.9],[2021,24.5],[2026,24.5]],
be:[[1897,4.1],[1925,2.1],[1935,1.4],[1959,2.9],[1970,4.0],[1979,4.5],[1989,4.5],[2000,4.1],[2011,3.3],[2021,3.1],[2026,3.1]],
ua:[[1925,0.03],[1935,0.09],[1959,1.4],[1970,2.3],[1979,2.7],[1989,3.5],[2000,2.7],[2011,2.2],[2021,2.2],[2026,2.2]],
pl:[[1897,3.4],[1925,2.8],[1935,2.5],[1959,2.9],[1970,2.7],[1979,2.5],[1989,2.3],[2000,2.5],[2011,2.2],[2021,2.0],[2026,2.0]],
lt:[[1897,1.3],[1925,1.3],[1935,1.2],[1959,1.6],[1970,1.7],[1979,1.5],[1989,1.3],[2000,1.4],[2011,1.2],[2021,1.1],[2026,1.1]],
je:[[1897,7.4],[1925,5.2],[1935,4.8],[1959,1.8],[1970,1.6],[1979,1.1],[1989,0.9],[2000,0.4],[2011,0.3],[2021,0.2],[2026,0.2]],
de:[[1897,6.2],[1925,3.8],[1935,3.2],[1959,0.08],[1970,0.2],[1979,0.1],[1989,0.1],[2000,0.1],[2011,0.1],[2021,0.1],[2026,0.1]],
ro:[[1925,0.2],[1935,0.2],[1959,0.2],[1970,0.2],[1979,0.3],[1989,0.3],[2000,0.3],[2011,0.3],[2021,0.3],[2026,0.3]],
ee:[[1897,0.93],[1925,0.4],[1935,0.4],[1959,0.2],[1970,0.2],[1979,0.2],[1989,0.1],[2000,0.1],[2011,0.1],[2021,0.1],[2026,0.1]]
};
function at(s,y){if(y<=s[0][0])return s[0][1];for(let i=0;i<s.length-1;i++){const[a,va]=s[i],[b,vb]=s[i+1];if(y>=a&&y<=b)return va+(vb-va)*(y-a)/(b-a);}return s[s.length-1][1];}
function st(y){if(y<=1919)return'o';if(y<=1933)return'd';if(y<=1939)return'o';if(y<=1990)return'x';return'd';}
function per(y){if(y<=1200)return'Baltu cilšu laikmets';if(y<=1561)return'Livonijas konfederācija';if(y<=1721)return'Zviedru un Polijas–Lietuvas kundzība';if(y<SERF)return'Krievijas impērija (dzimtbūšana)';if(y<=1917)return'Krievijas impērija';if(y<=1919)return'Neatkarības karš';if(y<=1933)return'Parlamentārā republika';if(y<=1939)return'Ulmaņa autoritārais režīms';if(y===1940)return'Padomju okupācija';if(y<=1944)return'Nacistu Vācijas okupācija';if(y<=1990)return'Padomju okupācija';return'Atjaunotā neatkarīgā republika';}

const ERAS=[
{s:800,e:1200,c:'o1',t:'Baltu cilšu laikmets',lbl:false},
{s:1200,e:1561,c:'o2',t:'Livonijas konfederācija',lbl:true},
{s:1561,e:1721,c:'o3',t:'Zviedru un Polijas–Lietuvas kundzība',lbl:true},
{s:1721,e:1817,c:'o4',t:'Krievijas impērija (dzimtbūšana)',lbl:true},
{s:1817,e:1918,c:'o',t:'Krievijas impērija',lbl:true},
{s:1918,e:1920,c:'war',t:'Neatkarības karš',lbl:true},
{s:1920,e:1934,c:'d',t:'Parlamentārā republika',lbl:false},
{s:1934,e:1940,c:'o',t:'Ulmaņa autoritārais režīms',lbl:true},
{s:1940,e:1941,c:'x',t:'Padomju okupācija',lbl:true},
{s:1941,e:1945,c:'nz',t:'Nacistu Vācijas okupācija',lbl:true},
{s:1945,e:1991,c:'x',t:'Padomju okupācija',lbl:true},
{s:1991,e:2026,c:'d',t:'Atjaunotā republika',lbl:true}];
const colorOf={
  o:'var(--c-o)',
  o1:'color-mix(in srgb,var(--c-o) 52%,var(--bg))',
  o2:'color-mix(in srgb,var(--c-o) 84%,var(--ink))',
  o3:'color-mix(in srgb,var(--c-o) 74%,var(--bg))',
  o4:'color-mix(in srgb,var(--c-o) 76%,var(--ink))',
  d:'var(--c-dl)',x:'var(--c-x)',war:'var(--c-war)',nz:'var(--c-nazi)'
};

// Priekšskatījumi lapā krasas.html. Noklusējuma palete “Atlants” ir definēta shared.css.
const palettes=[
  {
    name:'Baltijas jūra',
    light:{dl:'#086B70',dw:'#57B7AA',x:'#C95D41',o:'#C3BCAD',war:'#926928',nazi:'#473D56'},
    dark: {dl:'#53C7C0',dw:'#8CACEC',x:'#F1876C',o:'#797770',war:'#D7AE62',nazi:'#AE8CC3'}
  },
  {
    name:'Karmīns un lins',
    light:{dl:'#932B44',dw:'#CC8393',x:'#455C75',o:'#D7C6AD',war:'#766148',nazi:'#C3842D'},
    dark: {dl:'#EA8697',dw:'#C9A6E5',x:'#86A8CC',o:'#867A6B',war:'#C5B698',nazi:'#E5AC50'}
  },
  {
    name:'Indigo un dzintars',
    light:{dl:'#4945AF',dw:'#298B9B',x:'#E29923',o:'#ADB9CF',war:'#197B70',nazi:'#853660'},
    dark: {dl:'#A29BFF',dw:'#6DC5DF',x:'#FFBD42',o:'#626D87',war:'#57C3A6',nazi:'#D676A9'}
  },
  {
    name:'Meža taka',
    light:{dl:'#185739',dw:'#46947B',x:'#90546C',o:'#B2C7A0',war:'#CB9036',nazi:'#482F44'},
    dark: {dl:'#89DEA1',dw:'#52B6C7',x:'#D78DA8',o:'#647D5B',war:'#E7BC69',nazi:'#895B88'}
  },
  {
    name:'Grafīts',
    light:{dl:'#262626',dw:'#A2A2A2',x:'#717171',o:'#D2D2D2',war:'#909090',nazi:'#393939'},
    dark: {dl:'#E2E2E2',dw:'#7B7B7B',x:'#979797',o:'#525252',war:'#AFAFAF',nazi:'#646464'}
  },
  {
    name:'Saulriets',
    light:{dl:'#552453',dw:'#9864A6',x:'#DC4635',o:'#F5BC82',war:'#B56131',nazi:'#882649'},
    dark: {dl:'#D8A7FA',dw:'#A177BE',x:'#FF7861',o:'#A5714B',war:'#FFCF76',nazi:'#B53C62'}
  },
  {
    name:'Atlants',
    light:{dl:'#174F80',dw:'#448A94',x:'#AD5042',o:'#B9C4CE',war:'#BC8935',nazi:'#393541'},
    dark: {dl:'#76B6EC',dw:'#5FB7B1',x:'#D67F71',o:'#596979',war:'#E2B965',nazi:'#8A8298'}
  },
  {
    name:'Slāneklis',
    light:{dl:'#00685F',dw:'#5FA598',x:'#4D6077',o:'#C6CBC9',war:'#B68243',nazi:'#262C37'},
    dark: {dl:'#69CABC',dw:'#A4BCA4',x:'#91A7C2',o:'#59615F',war:'#DDB47C',nazi:'#746D86'}
  },
  {
    name:'Karmīna akcents',
    light:{dl:'#303D4A',dw:'#568997',x:'#942F43',o:'#CCC7C0',war:'#8B7454',nazi:'#532235'},
    dark: {dl:'#CBD4DD',dw:'#80ADBA',x:'#DA778B',o:'#716F6E',war:'#C5AE88',nazi:'#985569'}
  }
];
function applyPalette(element,colors){
  for(const [key,value] of Object.entries(colors)){
    element.style.setProperty('--c-'+key,value);
  }
}
const paletteNumber=Number(new URLSearchParams(location.search).get('palette'));
const systemTheme=window.matchMedia('(prefers-color-scheme: dark)');
const previewPalette=palettes[paletteNumber-1];
if(previewPalette){
  const syncPreview=()=>applyPalette(document.documentElement,previewPalette[systemTheme.matches?'dark':'light']);
  syncPreview();
  systemTheme.addEventListener('change',syncPreview);
}

function renderEraStrip(strip,start){
  strip.replaceChildren();
  for(const era of ERAS){
    if(era.e<=start)continue;
    const from=Math.max(start,era.s);
    const segment=document.createElement('div');
    segment.style.flex=era.e-from;
    segment.style.background=colorOf.o;
    segment.style.background=`var(--era-${era.s}, ${colorOf[era.c]})`;
    segment.title=from+'–'+era.e+' '+era.t;
    strip.appendChild(segment);
  }
}

/* Ziņo šī iframe augstumu vecākam logam (index.html), lai tas var pielāgot iframe augstumu.
   Nekaitīgi, ja lapa netiek rādīta iframe iekš (parent===window — ziņa vienkārši netiek sūtīta). */
function reportHeightToParent(){
  if(window.parent===window)return;
  const send=()=>window.parent.postMessage({mcEmbedHeight:document.documentElement.scrollHeight},'*');
  new ResizeObserver(send).observe(document.body);
  window.addEventListener('load',send);
  send();
}

// Gada izvēle darbojas arī tad, ja nav ielādēta diagrammu bibliotēka.
// Slēdzis #showAncient un saite #viewLink lapā nav obligāti; `from` ir slīdņa pirmais gads.
function initYearSelector(onSelect,from=SERF){
  const slider=document.getElementById('sl');
  const toggle=document.getElementById('showAncient');
  const strip=document.getElementById('strip');
  const axis=document.getElementById('axisLabels');
  const link=document.getElementById('viewLink');
  const destination=link?.getAttribute('href');
  const params=new URLSearchParams(location.search);
  const requested=Number(params.get('year'));
  const initial=Number.isInteger(requested)&&requested>=ANCIENT&&requested<=MAXY
    ? requested : Number(slider.value);
  if(toggle)toggle.checked=initial<SERF||params.get('ancient')==='1';
  let start;
  const position=y=>100*(y-start)/(MAXY-start);

  function renderAxis(){
    const width=axis.clientWidth;
    axis.replaceChildren();
    let last=12;
    function tick(y){
      const label=document.createElement('span');
      label.style.left=position(y)+'%';
      label.textContent=y;
      axis.appendChild(label);
    }
    tick(start);
    for(const era of ERAS){
      const x=position(era.s)*width/100;
      if(era.lbl && x-last>=38 && width-x>=50){
        tick(era.s);
        last=x;
      }
    }
    tick(MAXY);
  }

  function select(year){
    slider.value=year;
    const period=per(year);
    document.getElementById('yr').textContent=year;
    document.getElementById('pd').textContent=period;
    document.getElementById('mk').style.left=position(year)+'%';
    slider.setAttribute('aria-valuetext',year+'. gads, '+period);
    if(link){
      link.href=destination+'?year='+year+(toggle?.checked?'&ancient=1':'');
      if(previewPalette)link.href+='&palette='+paletteNumber;
    }
    onSelect(year,start);
  }

  function setRange(year){
    start=toggle?.checked?ANCIENT:from;
    slider.min=start;
    slider.max=MAXY;
    renderEraStrip(strip,start);
    renderAxis();
    select(Math.max(start,year));
  }

  toggle?.addEventListener('change',()=>setRange(Number(slider.value)));
  slider.addEventListener('input',()=>select(Number(slider.value)));
  slider.addEventListener('pointermove',event=>{
    if(event.pointerType!=='mouse')return;
    const segment=Array.from(strip.children).find(el=>event.clientX<el.getBoundingClientRect().right);
    slider.title=(segment||strip.lastElementChild).title;
  });
  setRange(initial);
  new ResizeObserver(renderAxis).observe(axis);
}
