/* Koplietotie dati un palīgfunkcijas — izmanto index.html, laika-skala.html un
   etniskais-sastavs.html. Ielādēts ar <script src="shared.js">, nevis fetch(), jo file://
   lapās fetch()/XHR uz citiem lokāliem failiem ir bloķēts (CORS); <script src> un
   <iframe src> tiek ielādēti normāli arī bez servera. */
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
{s:800,e:1200,c:'o',t:'Baltu cilšu laikmets',lbl:false},
{s:1200,e:1561,c:'o',t:'Livonijas konfederācija',lbl:true},
{s:1561,e:1721,c:'o',t:'Zviedru un Polijas–Lietuvas kundzība',lbl:true},
{s:1721,e:1817,c:'o',t:'Krievijas impērija (dzimtbūšana)',lbl:true},
{s:1817,e:1918,c:'o',t:'Krievijas impērija',lbl:true},
{s:1918,e:1920,c:'war',t:'Neatkarības karš',lbl:true},
{s:1920,e:1934,c:'d',t:'Parlamentārā republika',lbl:false},
{s:1934,e:1940,c:'o',t:'Ulmaņa autoritārais režīms',lbl:true},
{s:1940,e:1941,c:'x',t:'Padomju okupācija',lbl:true},
{s:1941,e:1945,c:'nz',t:'Nacistu Vācijas okupācija',lbl:true},
{s:1945,e:1991,c:'x',t:'Padomju okupācija',lbl:true},
{s:1991,e:2026,c:'d',t:'Atjaunotā republika',lbl:true}];
const colorOf={o:'var(--c-o)',d:'var(--c-dl)',x:'var(--c-x)',war:'var(--c-war)',nz:'var(--c-nazi)'};

/* Ziņo šī iframe augstumu vecākam logam (index.html), lai tas var pielāgot iframe augstumu.
   Nekaitīgi, ja lapa netiek rādīta iframe iekš (parent===window — ziņa vienkārši netiek sūtīta). */
function reportHeightToParent(){
  if(window.parent===window)return;
  const send=()=>window.parent.postMessage({mcEmbedHeight:document.documentElement.scrollHeight},'*');
  new ResizeObserver(send).observe(document.body);
  window.addEventListener('load',send);
  send();
}
