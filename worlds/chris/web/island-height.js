import * as T from './vendor/three.js'
import {lands,middle,roads} from '../../../shared/lands.js'
import {blank,borders,cityLevel,cityPoint,cityScale,hub,islandDistance,lake,lakeLevel,lakeSize,landLevel,ridges,sandy,seat,seaward,wedge} from './island-guide.js'
import {detour,layout,places,southOf} from './island-places.js'

// The shape of the island as one grid of heights, sea floor included. It is
// raised from noise, worn down by rain, then cut by the roads and streams.
// Nothing is computed until the map is first opened.
export const cell=.8,wide=433,deep=281
const tau=Math.PI*2,{smoothstep,lerp,clamp}=T.MathUtils
const X=i=>(i-(wide-1)/2)*cell,Z=j=>(j-(deep-1)/2)*cell
const bell=(n,d)=>Math.exp(-(n*n)/(d*d))

function seeded(seed){return ()=>(seed=seed*16807%2147483647)/2147483647}
const deck=(()=>{
  const random=seeded(4711),p=Array.from({length:256},(_,i)=>i)
  for(let i=255;i;i--){const j=Math.floor(random()*(i+1));[p[i],p[j]]=[p[j],p[i]]}
  return new Uint8Array([...p,...p])
})()
const slopeX=new Float32Array(256).map((_,i)=>Math.cos(i*2.39996)*1.5),slopeZ=new Float32Array(256).map((_,i)=>Math.sin(i*2.39996)*1.5)
export function noise(x,z){
  const a=Math.floor(x),b=Math.floor(z),u=x-a,v=z-b,i=a&255,j=b&255
  const at=(di,dj)=>{const k=deck[deck[(i+di)&255]+((j+dj)&255)];return slopeX[k]*(u-di)+slopeZ[k]*(v-dj)}
  const s=u*u*u*(u*(u*6-15)+10),t=v*v*v*(v*(v*6-15)+10)
  return lerp(lerp(at(0,0),at(1,0),s),lerp(at(0,1),at(1,1),s),t)
}
export function fbm(x,z,octaves=4){
  let sum=0,size=.55
  for(let i=0;i<octaves;i++){sum+=noise(x,z)*size;size*=.5;x=x*2.03+17.1;z=z*2.03-9.4}
  return sum
}
function crest(x,z){
  let sum=0,size=.56,hold=1
  for(let i=0;i<5;i++){
    const v=(1-Math.abs(noise(x,z))*1.35)**2
    sum+=v*size*hold;hold=clamp(v*1.4,0,1);size*=.5;x=x*2.07+5.3;z=z*2.07+3.1
  }
  return sum
}

function spaced(points,closed=false){
  const spline=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)),closed)
  const path=spline.getSpacedPoints(Math.round(spline.getLength()/1.22))
  path.closed=closed
  return path
}
const aim=(a,b)=>{const d=Math.hypot(b[0]-a[0],b[1]-a[1]);return [(b[0]-a[0])/d,(b[1]-a[1])/d]}
// The city's own streets take over inside its canal.
const cityGate=.42,placeLevel=2.1
// The roads in lands.js, laid out on the ground: one road along the coast
// through every land, a ring around the lake, and a spoke to it from each.
function streetPlan(full){
  const gate={brooke:[9,47.4]}
  for(const l of blank){
    const p=seat(l),[x,z]=aim(p,middle)
    gate[l.id]=[p[0]+x*21,p[1]+z*21]
  }
  gate.chris=cityPoint(Math.PI/2,.78)
  const found=full?places():[]
  for(const {seat:[x,z],r} of found)for(const g of Object.values(gate)){
    const d=Math.hypot(g[0]-x,g[1]-z)
    if(d<r+2.2){const k=(r+2.2)/(d||1);g[0]=x+(g[0]-x)*k;g[1]=z+(g[1]-z)*k}
  }
  const bend=points=>found.length?points.flatMap((p,i)=>i?detour([points[i-1],p]).slice(1):[p]):points
  const between=(a,b,f)=>[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]
  const order=['holden','cole','brooke','harrison','vivian'].map(id=>gate[id])
  const coast=[cityPoint(0,cityGate),cityPoint(.02,1),cityPoint(.1,1.22)]
  for(const [i,g] of order.entries()){
    if(i)coast.push(between(order[i-1],g,.5))
    coast.push(g)
  }
  coast.push(cityPoint(Math.PI-.1,1.22),cityPoint(Math.PI-.02,1),cityPoint(Math.PI,cityGate))
  const ring=a=>[lake[0]+Math.cos(a)*(lakeSize[0]+4.6),lake[1]+Math.sin(a)*(lakeSize[1]+4.2)]
  const spokes=roads.filter(([a,b])=>Math.abs(lands.findIndex(l=>l.id===a)-lands.findIndex(l=>l.id===b))===3).flat().map(id=>{
    const end=id==='chris'?gate.chris:id==='brooke'?gate.brooke:between(seat(lands.find(l=>l.id===id)),middle,.17)
    const start=ring(Math.atan2(end[1]-lake[1],end[0]-lake[0])),[x,z]=aim(start,end),m=between(start,end,.5)
    return spaced(found.length&&detour([start,end]).length>2?detour([start,end]):[start,[m[0]-z*1.6,m[1]+x*1.6],end])
  })
  const main=spaced(bend(coast))
  return [main,...spokes,spaced(Array.from({length:16},(_,i)=>ring(i*tau/16)),true),
    // Two waterfront streets in Brooke Land.
    spaced([[-14,47.4],[-19,55],[-32,59],[-41,54]]),spaced([[33,46],[37,55],[49,57],[57,50]]),...lanes(found,main)]
}
// Every neighborhood has a road from its south gate to its own land, and to
// the neighborhoods it names.
function lanes(found,main){
  const all=[]
  for(const q of found){
    // Straight out of the town first, then to the nearest bit of the big road.
    const start=southOf(q),[x,z]=aim(q.seat,start),out=[q.seat[0]+x*(q.r+2.4),q.seat[1]+z*(q.r+2.4)]
    const near=main.reduce((m,o)=>Math.hypot(o.x-out[0],o.z-out[1])<Math.hypot(m.x-out[0],m.z-out[1])?o:m)
    const end=[near.x,near.z]
    all.push(spaced(Math.hypot(end[0]-out[0],end[1]-out[1])<4?[start,end]:[start,...detour([out,end])]))
    for(const name of q.roads){
      const to=found.find(o=>o!==q&&o.land===q.land&&(o.slug===name||o.id===name))
      if(!to||to.roads.includes(q.slug)&&to.id<q.id)continue
      const [x,z]=aim(q.seat,to.seat)
      all.push(spaced([[q.seat[0]+x*q.r*.8,q.seat[1]+z*q.r*.8],[to.seat[0]-x*to.r*.8,to.seat[1]-z*to.r*.8]]))
    }
  }
  return all.filter(path=>path.length>1)
}
// The canal first, then a brook from the lake down every border.
function streamPlan(){
  const canal=spaced(Array.from({length:32},(_,i)=>cityPoint(i*tau/32)),true)
  return [canal,...borders.flatMap((a,i)=>{
    if(ridges.includes(i))return []
    const c=Math.cos(a),s=Math.sin(a),points=[]
    for(let r=1/Math.hypot(c/lakeSize[0],s/lakeSize[1])-1.5;r<200;r+=5){
      const sway=points.length>1?1.9*Math.sin(r*.21+i):0
      const x=lake[0]+c*r-s*sway,z=lake[1]+s*r+c*sway
      points.push([x,z])
      if(islandDistance(x,z)>5)break
    }
    return [spaced(points)]
  })]
}
// For every cell near a path: how far, and which height the path has there.
function field(paths,reach){
  const away=new Float32Array(wide*deep).fill(99),level=new Float32Array(wide*deep),r=Math.ceil(reach/cell)
  for(const path of paths)for(const q of path){
    const a=Math.round(q.x/cell+(wide-1)/2),b=Math.round(q.z/cell+(deep-1)/2)
    for(let j=Math.max(0,b-r);j<=Math.min(deep-1,b+r);j++)for(let i=Math.max(0,a-r);i<=Math.min(wide-1,a+r);i++){
      const d=Math.hypot(X(i)-q.x,Z(j)-q.z),k=j*wide+i
      if(d<away[k]){away[k]=d;level[k]=q.y}
    }
  }
  return {away,level}
}
const lakeReach=(x,z)=>Math.hypot((x-lake[0])/lakeSize[0],(z-lake[1])/lakeSize[1])*(1+.16*fbm(x*.13+4,z*.13,2))
// Balboa's little island and the long sand spit in front of it.
const islet=(x,z)=>lerp(-14,1.2,smoothstep(1-Math.hypot((x-12)/8.5,(z-74.53)/4.5)+.06*noise(x*.4,z*.4),-.3,.16))
const spit=(x,z)=>lerp(-14,.84,smoothstep(Math.min((20-Math.abs(x-9.2))/7,(3.5-Math.abs(z-81.1-.0036*(x-9)**2))/2.6)+.3*noise(x*.16,z*.3),-1.9,.4))

function build(){
  const n=wide*deep,h=new Float32Array(n)
  const plain=streetPlan(),streets=places().length?streetPlan(true):plain,streams=streamPlan()
  const traffic=field(plain,10).away,wet=field(streams,10).away
  // How much each land has a say, blended softly over the borders.
  const share={}
  for(const id of [...lands.map(l=>l.id),'meadow'])share[id]=new Float32Array(n)
  for(let j=0;j<deep;j++)for(let i=0;i<wide;i++){
    const x=X(i),z=Z(j),k=j*wide+i
    const u=x+3.5*noise(x*.09,z*.09),v=z+3.5*noise(x*.09+40,z*.09)
    share[cityScale(x,z)<1.04?hub.id:Math.hypot((u-lake[0])*.85,v-lake[1])<15.5?'meadow':wedge(u,v).id][k]=1
  }
  const line=new Float32Array(Math.max(wide,deep))
  for(const w of Object.values(share))for(let pass=0;pass<2;pass++){
    for(let j=0;j<deep;j++)blur(w,j*wide,1,wide,line,3)
    for(let i=0;i<wide;i++)blur(w,i,wide,deep,line,3)
  }
  const {brooke,harrison,vivian,holden,cole}=share
  const inland=new Float32Array(n),cliffs=new Float32Array(n)
  for(let j=0;j<deep;j++)for(let i=0;i<wide;i++){
    const x=X(i),z=Z(j),k=j*wide+i
    // Bays and points of every size, but a calm shore around the harbor.
    const beachy=sandy(x,z),calm=Math.max(beachy,smoothstep(z,34,46)*smoothstep(78-Math.abs(x-10),0,14))
    const s=inland[k]=-islandDistance(x,z)+(1-calm*.9)*(fbm(x*.042+2,z*.042,3)*9+fbm(x*.19,z*.19,3)*2.6)
    const nearRoad=smoothstep(traffic[k],1.5,8.5),nearWater=smoothstep(wet[k],2,9.5),open=nearRoad*nearWater
    if(s<0){
      // A bright shelf, then the drop into blue water.
      h[k]=-.06-.085*-s-7.5*smoothstep(-s+fbm(x*.07,z*.07,2)*7,9,27)
    }else{
      const bluff=cliffs[k]=smoothstep(fbm(x*.036+7,z*.036+3,2),-.1,.12)*(1-calm)*smoothstep(wet[k],3,9.4)*(1-.75*cole[k])*(1-brooke[k])
      const beach=1.3*smoothstep(s,-1,9+7*beachy)
      const top=(2.7+2.4*fbm(x*.08,z*.08,2)+1.4*holden[k]+harrison[k])*(1-.45*smoothstep(s,9,26))
      let y=lerp(beach,top*smoothstep(s,.2,2.3),bluff)
      const soft=smoothstep(s,5,20)*open
      const swell=fbm(x*.05,z*.05,4)
      y+=soft*((.35+swell)*(brooke[k]*.6+cole[k]*1.2+harrison[k]*1.6+vivian[k]*3.4+holden[k]*4.6)+fbm(x*.21,z*.21,3)*(.4*holden[k]+.3*vivian[k]+.3))
      // Piles of bare rock on the savanna, and tors on the moor.
      const pile=fbm(x*.1-6,z*.1+2,3)
      y+=open*(cole[k]*smoothstep(pile,.27,.35)*2.6+holden[k]*smoothstep(pile,.24,.36)*2.4)*smoothstep(s,3,8)
      // Every land has hills on its inland side, and two of the borders are
      // mountains with snow on top.
      const u=x-middle[0],v=z-middle[1],r=Math.hypot(u,v)
      const back=smoothstep(r,17,30)*smoothstep(62-r,0,16)
      y+=back*open*(brooke[k]*3.4+cole[k]*4+harrison[k]*2.5+vivian[k]*5.4+holden[k]*6+share.chris[k]*2.5)*Math.max(0,.55+fbm(x*.06+3,z*.06,4)*1.3)
      for(const i of ridges){
        const c=Math.cos(borders[i]),d=Math.sin(borders[i]),along=u*c+v*d,off=v*c-u*d+2.6*Math.sin(along*.17+i)
        const wall=bell(off,8.5)*smoothstep(along,16,30)*smoothstep(80-along,0,30)*smoothstep(s,1,9)
        if(wall>.01)y+=wall*(3.5+17*crest(x*.034+1.7,z*.034+i))*smoothstep(nearRoad,0,.9)
      }
      h[k]=y
    }
    h[k]=Math.max(h[k],islet(x,z),spit(x,z))
  }
  rain(h)
  // Flat-topped red mesas with a broken skirt. Rain has barely touched them.
  for(let j=0;j<deep;j++)for(let i=0;i<wide;i++){
    const k=j*wide+i,x=X(i),z=Z(j)
    if(harrison[k]<.02||inland[k]<1)continue
    const table=fbm(x*.036+11,z*.036-5,4)+.035*noise(x*.5,z*.5)+.02*noise(x*1.1,z*1.1)
    h[k]+=harrison[k]*smoothstep(traffic[k],2,8.5)*smoothstep(wet[k],3,9.5)*smoothstep(inland[k],3,13)*(1-sandy(x,z))
      *(smoothstep(table,-.12,.03)*1.6+smoothstep(table,.02,.05)*3.4+smoothstep(table,.1,.125)*2.6+smoothstep(table,.2,.23)*2.8)
  }
  for(let j=0;j<deep;j++)for(let i=0;i<wide;i++){
    const x=X(i),z=Z(j),k=j*wide+i,s=inland[k]
    // Every land has a level floor, so there is always somewhere to build.
    h[k]=lerp(h[k],cityLevel,smoothstep(1.3-cityScale(x,z),0,.18)*smoothstep(s,.8,6))
    const beachy=sandy(x,z),dry=smoothstep(s,1.5+2*beachy,8+4*beachy)
    for(const l of lands)if(l!==hub){
      const [a,b]=seat(l)
      h[k]=lerp(h[k],landLevel,dry*smoothstep((l.id==='brooke'?26:28)-Math.hypot((x-a)*.95,z-b)+4*fbm(x*.08,z*.08,3),0,8))
    }
    h[k]=lerp(h[k],lakeLevel+.35+.5*fbm(x*.1,z*.1,2),smoothstep(2.15-lakeReach(x,z),0,.6))
  }
  // Neighborhoods come last, so nothing far from them moves. Each has a level
  // floor and hills all round, but none before its south gate.
  const near=places().length?field(streets,10).away:traffic
  for(const {seat:[a,b],r,land} of places()){
    const [u,v]=seaward(land),mine=share[land.id]
    for(let j=0;j<deep;j++)for(let i=0;i<wide;i++){
      const x=X(i)-a,z=Z(j)-b,d=Math.hypot(x,z)/r,k=j*wide+i
      if(d>2)continue
      const open=smoothstep(near[k],1.5,6)*smoothstep(wet[k],2,8)*mine[k]*(1-smoothstep((x*u+z*v)/r,.5,1))*smoothstep(cityScale(X(i),Z(j)),1.12,1.32)
      h[k]+=open*smoothstep(d,1,1.32)*smoothstep(1.95-d,0,.5)*(1.6+3*fbm(X(i)*.09,Z(j)*.09,3))
      if(wet[k]>2.5)h[k]=lerp(h[k],placeLevel,smoothstep(1.16-d,0,.16))
    }
  }
  const at=reader(h)
  for(const path of streets){
    for(const q of path)q.y=Math.max(.7,at(q.x,q.z))
    ease(path,5);ease(path,4)
    for(const q of path)q.y+=.16
  }
  const {away,level}=field(streets,7)
  for(let k=0;k<n;k++)if(away[k]<7)h[k]=lerp(level[k]-.1,h[k],smoothstep(away[k],1.7,2.6+Math.abs(h[k]-level[k])*1.7))
  for(const [i,path] of streams.entries()){
    // The canal is an arm of the sea.
    let y=i?lakeLevel-.03:-.12
    for(const [j,q] of path.entries()){
      if(i)y=Math.max(-.12,Math.min(y,at(q.x,q.z)-.3))
      q.y=i?lerp(y,-.12,smoothstep(j,path.length-14,path.length-4)):y
    }
  }
  for(const [i,path] of streams.entries()){
    const {away,level}=field([path],8),half=i?.95:2.35
    for(let k=0;k<n;k++)if(away[k]<8){
      const bed=level[k]-(i?.42:1.05)
      h[k]=Math.min(h[k],lerp(bed,h[k],smoothstep(away[k],half*.55,half+1+Math.max(0,h[k]-level[k])*1.1)))
    }
  }
  for(let j=0;j<deep;j++)for(let i=0;i<wide;i++){
    const r=lakeReach(X(i),Z(j)),k=j*wide+i
    if(r<1.07)h[k]=Math.min(h[k],lakeLevel+.35-3*(1.07-r)**.8)
  }
  return {h,share,inland,cliffs,streets,streams,at}
}
function blur(a,from,stride,count,line,r){
  let sum=0
  for(let i=-r;i<=r;i++)sum+=a[from+Math.max(0,i)*stride]
  for(let i=0;i<count;i++){
    line[i]=sum/(r*2+1)
    sum+=a[from+Math.min(count-1,i+r+1)*stride]-a[from+Math.max(0,i-r)*stride]
  }
  for(let i=0;i<count;i++)a[from+i*stride]=line[i]
}
function ease(path,r){
  const y=path.map(q=>q.y),n=y.length
  for(let i=0;i<n;i++){
    let sum=0
    for(let j=-r;j<=r;j++)sum+=y[path.closed?(i+j+n-1)%(n-1):clamp(i+j,0,n-1)]
    path[i].y=sum/(r*2+1)
  }
}
const reader=h=>(x,z)=>{
  const u=clamp(x/cell+(wide-1)/2,0,wide-1.001),v=clamp(z/cell+(deep-1)/2,0,deep-1.001)
  const i=Math.floor(u),j=Math.floor(v),k=j*wide+i
  return lerp(lerp(h[k],h[k+1],u-i),lerp(h[k+wide],h[k+wide+1],u-i),v-j)
}
// Drops of rain run downhill, carry soil away and leave it where they slow.
// This is what cuts gullies into the mountains and rounds the moor.
function rain(h){
  const random=seeded(9001),high=[]
  for(let k=0;k<h.length;k++)if(h[k]>2.8)high.push(k)
  for(let drop=0;drop<42000;drop++){
    const k=high[Math.floor(random()*high.length)]
    let x=k%wide+random()*.9,z=Math.floor(k/wide)+random()*.9,dx=0,dz=0,speed=1,water=1,load=0
    for(let life=0;life<34;life++){
      const i=Math.floor(x),j=Math.floor(z)
      if(i<1||j<1||i>wide-3||j>deep-3)break
      const u=x-i,v=z-j,q=j*wide+i,a=h[q],b=h[q+1],c=h[q+wide],d=h[q+wide+1]
      const y=lerp(lerp(a,b,u),lerp(c,d,u),v)
      dx=dx*.08-lerp(b-a,d-c,v)*.92;dz=dz*.08-lerp(c-a,d-b,u)*.92
      const l=Math.hypot(dx,dz)
      if(l<1e-5||y<1.5)break
      dx/=l;dz/=l;x+=dx;z+=dz
      const m=Math.floor(x),o=Math.floor(z),s=x-m,t=z-o,w=o*wide+m
      const fall=lerp(lerp(h[w],h[w+1],s),lerp(h[w+wide],h[w+wide+1],s),t)-y
      const room=Math.max(-fall,.012)*speed*water*1.7
      const change=fall>0?Math.min(fall,load):load>room?(load-room)*.3:-Math.min((room-load)*.22,-fall*.4)*smoothstep(y,1.5,4)
      load-=change
      h[q]+=change*(1-u)*(1-v);h[q+1]+=change*u*(1-v);h[q+wide]+=change*(1-u)*v;h[q+wide+1]+=change*u*v
      speed=Math.sqrt(Math.max(.02,speed*speed-fall*1.4));water*=.965
    }
  }
  // Take the needles off.
  const raw=h.slice()
  for(const k of high)h[k]=raw[k]*.4+.1*(raw[k-1]+raw[k+1]+raw[k-wide]+raw[k+wide])+.05*(raw[k-1-wide]+raw[k+1-wide]+raw[k-1+wide]+raw[k+1+wide])
}

let made,plan
// Laid out again when a neighborhood is added or moved.
export const survey=()=>{
  if(!made||plan!==layout()){plan=layout();made=build()}
  return made
}
export const height=(x,z)=>survey().at(x,z)
export {X as gridX,Z as gridZ}
