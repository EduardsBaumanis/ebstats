// Run with a local directory containing Natural Earth 10m GeoJSON and Terrain Tiles.
// See README for the geographic data sources and filenames. Requires Node and sharp.
const { readFileSync,writeFileSync }=require('node:fs');
const sharp=require('sharp');
const {project,unproject}=require('./projection.cjs');
const dir=process.argv[2];
const round=n=>Math.round(n*10)/10;
const point=([x,y])=>project(x,y).map(round);
function segment(coords) {
  return 'M'+coords.map(p=>p.join(',')).join(' ');
}
function shapes(key) {
  let d='';
  const features=JSON.parse(readFileSync(dir+'/'+key+'.geojson')).features;
  for(const {properties,geometry} of features){
    if(properties.name==='Pljavinjas' || ['Reservoir','Lake Centerline'].includes(properties.featurecla)) continue;
    const multi=geometry.type.startsWith('Multi')?geometry.coordinates:[geometry.coordinates];
    for(const shape of multi){
      const polygon=geometry.type.endsWith('Polygon');
      const coords=polygon?shape[0]:shape;
      const inside=([lon,lat])=>lon>12&&lon<38&&lat>47&&lat<63;
      if(!coords.some(inside))continue;
      if(polygon){
        // Fold distant segments onto a collar well outside the printed frame.
        const ring=coords.map(([x,y])=>[Math.max(12,Math.min(38,x)),Math.max(47,Math.min(63,y))])
          .filter(([x,y],i,a)=> !i || x!==a[i-1][0] || y!==a[i-1][1])
          .filter(([x,y],i,a)=> !i || i===a.length-1 ||
            !(x===a[i-1][0]&&x===a[i+1][0] || y===a[i-1][1]&&y===a[i+1][1]));
        if(ring.length>2)d+=segment(ring.map(point))+'Z';
      }else{
        let line=[];
        for (const p of coords){
          if(inside(p))line.push(point(p));
          else { if(line.length>1)d+=segment(line); line=[]; }
        }
        if(line.length>1)d+=segment(line);
      }
    }
  }
  return d;
}

async function relief() {
  const tiles={};
  for(let x=34;x<=38;x++) for(let y=17;y<=22;y++){
    tiles[x+'-'+y]=await sharp(dir+'/'+x+'-'+y+'.png').removeAlpha().raw().toBuffer();
  }
  function height(x,y){
    const t=tiles[(x>>8)+'-'+(y>>8)];
    if(!t)return 0;
    const i=((x&255)+256*(y&255))*3;
    return Math.max(0,256*t[i]+t[i+1]-32768);
  }
  const w=1460,h=1950;
  const pixels=Buffer.alloc(w*h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const [lon,lat]=unproject(x,y);
    const u=Math.floor((180+lon)*16384/360),v=Math.floor(8192*(1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI));
    const dx=height(u+1,v)-height(u-1,v),dy=height(u,v+1)-height(u,v-1);
    const slope=Math.hypot(dx,dy);
    const strength=Math.sqrt(slope)*5.5-(dx+dy)*.18;
    pixels[y*w+x]=Math.min(132,Math.max(0,Math.round(strength/12)*12));
  }
  // Brown tinted transparent hillshade. Quantize to keep each standalone map small.
  const rgba=Buffer.alloc(w*h*4);
  for(let i=0;i<pixels.length;i++)rgba.writeUInt32BE(0x68401c00+pixels[i],4*i);
  const png=await sharp(rgba,{raw:{width:w,height:h,channels:4}}).blur(1.05).png({palette:true,colours:16,dither:0}).toBuffer();
  return png.toString('base64');
}

async function build(){
  let grid='';
  for(let lon=12;lon<=38;lon++)grid+=segment(Array.from({length:33},(_,i)=>point([lon,47+i/2])));
  for(let lat=47;lat<=63;lat++)grid+=segment(Array.from({length:53},(_,i)=>point([12+i/2,lat])));
  const land=shapes('land');
  const data=`<defs>
<path id="land" d="${land}"/>
<pattern id="waves" width="6" height="2" patternUnits="userSpaceOnUse"><path d="M0 1H6" stroke="#54817a" stroke-width=".27" opacity=".45"/></pattern>
</defs>
<rect width="1460" height="1950" fill="#c6d6c6"/>
<rect width="1460" height="1950" fill="url(#waves)"/>
<g fill="none" stroke="#829e90"><use href="#land" stroke-width="26" opacity=".18"/><use href="#land" stroke-width="11" opacity=".36"/></g>
<use href="#land" fill="#f3e5cd" stroke="#574837" stroke-width=".85"/>
<image href="data:image/png;base64,${await relief()}" width="1460" height="1950"/>
<g stroke="#536465" fill="none" stroke-linejoin="round">
<path stroke-width=".45" d="${shapes('rivers_europe')}"/>
<path stroke-width="1" d="${shapes('rivers_lake_centerlines')}"/>
<path fill="#9ab9ae" stroke-width=".6" d="${shapes('lakes')+shapes('lakes_europe')}"/>
</g>
<path fill="none" stroke="#645b4c" stroke-width=".45" opacity=".55" d="${grid}"/>`;
  writeFileSync(__dirname+'/physical.svg.inc',data);
}
build();
