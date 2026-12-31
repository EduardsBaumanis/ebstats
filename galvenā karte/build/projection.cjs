// Reference points measured on the Debes scan (pixel = [800 + 4x, 1480 + 4y]).
// The left two columns are geographic longitude and latitude.
const points = [
  [24.105,56.95,655,600],[23.713,56.65,618,645],[21.011,56.505,375,657],
  [21.565,57.394,431,518],[26.536,55.875,868,769],[27.333,56.51,940,666],
  [26.017,57.775,816,465],[22.592,57.757,522,464],[25.275,57.312,754,540],
  [24.754,59.437,708,197],[26.73,58.378,878,372],[24.497,58.386,692,367],
  [25.28,54.687,763,963],[23.904,54.899,631,926],[21.144,55.703,378,786],
  [20.45,54.71,313,948],[18.647,54.352,130,994],[21.012,52.23,340,1347],
  [19.945,50.065,213,1697],[27.562,53.904,980,1086],[30.205,55.19,1210,864],
  [30.335,59.934,1160,104],[28.33,57.82,1019,455],[32.04,54.782,1398,912],
  [30.523,50.45,1301,1630],[24.03,49.84,629,1747],[18.069,59.329,157,191],
  [24.938,60.17,725,83],[23.69,52.1,603,1380],[23.31,55.93,580,759],
];
function basis(x,y) {return [1,x,y,x*y,x*x,y*y]}
function regression(rows) {
  const sums=basis(0,0).map((_,i)=>Array.from({length:8},(_,j)=>
    rows.reduce((a,r)=>a+r[i]*r[j],0)));
  for (let i=0;i<6;i++) {
    const row=sums[i], d=row[i];
    for(let j=0;j<8;j++)row[j]/=d;
    sums.forEach((r,k)=>{
      if(k===i)return;
      const m=r[i];
      for(let j=0;j<8;j++)r[j]-=m*row[j];
    });
  }
  return (x,y)=>[6,7].map(k=>basis(x,y).reduce((a,t,i)=>a+t*sums[i][k],0));
}
const f=regression(points.map(([lon,lat,x,y])=>[...basis(lon-25,lat-55),x,y]));
const project=(lon,lat)=>f(lon-25,lat-55);
const unproject=regression(points.map(([lon,lat,x,y])=>[...basis(x,y),lon,lat]));
module.exports={project,unproject};
if(require.main===module) for (const [lon,lat,x,y] of points) console.log(x,y,...project(lon,lat).map(Math.round));
