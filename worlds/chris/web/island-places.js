import {blank,cityMini,hub,islandDistance,lake,lakeSize,mini,borders,seat,seaward} from './island-guide.js'
import {lands,middle} from '../../../shared/lands.js'

// Neighborhoods: whole places inside a land, as many as its owner makes. The
// server lists them, and each gets a level spot, hills, a road and a label.
// `at` in place.json is where in the slice: -1..1 across, -1 inland .. 1 coast.
// The more a land has, the smaller each is drawn.
const most=4,sizes=[13.6,13.6,11,9.6]
const key='chris.map.places',{sin,cos,hypot,abs,min,max,atan2,PI}=Math
const text=(v,or,n)=>typeof v==='string'&&v.trim()?v.trim().slice(0,n):or
const unit=v=>Number.isFinite(+v)?min(1,max(-1,+v)):0
let list=[],mark='[]'
export const places=()=>list
// Changes whenever the island has to be laid out again.
export const layout=()=>mark

// As close to where it was asked for as there is room.
function sit(l,at,others,r){
  const first=settle(l,at,others,r)
  if(first.clash<1)return first.seat
  const tries=[]
  for(let u=-1;u<1.1;u+=.25)for(let v=-1;v<1.1;v+=.25)tries.push([u,v,hypot(u-at[0],v-at[1])])
  let best=first
  for(const spot of tries.sort((a,b)=>a[2]-b[2])){
    const next=settle(l,spot,others,r)
    if(next.clash<best.clash)best=next
    if(best.clash<1)break
  }
  return best.seat
}
function settle(l,[across,out],others,reach){
  const i=lands.indexOf(l),to=borders[i],from=borders[(i+5)%6]-(i?0:2*PI),mid=(from+to)/2,half=(to-from)/2
  const a=mid-across*half*.75,c=cos(a),s=sin(a)
  let far=40
  while(islandDistance(middle[0]+c*far,middle[1]+s*far)<0)far+=.5
  const r=19+(out+1)/2*(far-19-reach)
  let clash=0,x=middle[0]+c*r,z=middle[1]+s*r
  const apart=(u,v,d)=>{const e=hypot(x-u,z-v)||1;if(e<d){clash+=d-e;x+=((x-u)||.1)/e*(d-e);z+=(z-v)/e*(d-e)}}
  // Make room between the main land, the lake, the streams and each other.
  for(let n=0;n<120;n++){
    clash=0
    for(const o of others)apart(...o.seat,reach*2.05)
    apart(...seat(l),l===hub?80*cityMini+reach+5:blank.includes(l)?80*mini*.75+reach:22)
    apart(...lake,max(...lakeSize)+reach+2)
    for(const [b,way] of [[from,1],[to,-1]]){
      const d=(-(x-middle[0])*sin(b)+(z-middle[1])*cos(b))*way,q=reach+3
      if(d<q){clash+=q-d;x-=sin(b)*way*(q-d);z+=cos(b)*way*(q-d)}
    }
    const inland=-islandDistance(x,z)-reach-4
    if(inland<0){clash-=inland;const e=hypot(x-middle[0],z-middle[1]);x+=(x-middle[0])/e*inland;z+=(z-middle[1])/e*inland}
  }
  return {seat:[x,z],clash}
}
export function setPlaces(all){
  const next=[]
  for(const l of lands){
    const mine=[],good=(Array.isArray(all?.[l.id])?all[l.id]:[]).filter(q=>/^[a-z0-9][a-z0-9-]*$/i.test(text(q?.slug,'',60))).slice(0,most)
    const r=sizes[good.length-1]
    for(const q of good){
      const slug=q.slug.trim()
      const at=Array.isArray(q.at)?[unit(q.at[0]),unit(q.at[1])]:[0,-.5]
      mine.push({id:l.id+'/'+slug,land:l,slug,name:text(q.name,slug.replace(/-/g,' '),40),about:text(q.about,'',160),color:l.color,
        weather:text(q.weather,'',20),roads:Object.values(q.roads&&typeof q.roads==='object'?q.roads:{}).filter(r=>typeof r==='string'),at,r,seat:sit(l,at,mine,r)})
    }
    next.push(...mine)
  }
  // The same list stays the same object, so labels are only redrawn for news.
  if(JSON.stringify(next)!==JSON.stringify(list)){
    list=next
    try{localStorage.setItem(key,JSON.stringify(all))}catch{}
  }
  const now=JSON.stringify(next.map(({id,at,weather,roads})=>[id,at,weather,roads]))
  if(now===mark)return false
  mark=now
  return true
}
// Remembered, so the island is right the first time it is drawn.
try{const was=localStorage.getItem(key);if(was)setPlaces(JSON.parse(was))}catch{}
// The way out to its own main land.
export const southOf=q=>{const [u,v]=seaward(q.land);return [q.seat[0]+u*q.r*.9,q.seat[1]+v*q.r*.9]}
// 1 at the middle of a neighborhood, 0 at its edge, less outside.
export const inPlace=(x,z)=>list.reduce((m,q)=>max(m,1-hypot(x-q.seat[0],z-q.seat[1])/q.r),-9)
// Lead a road around every neighborhood that stands in its way.
export function detour(points){
  if(!list.length)return points
  const out=[]
  for(let i=0;i<points.length-1;i++)for(let k=0;k<6;k++)out.push([points[i][0]+(points[i+1][0]-points[i][0])*k/6,points[i][1]+(points[i+1][1]-points[i][1])*k/6])
  out.push(points.at(-1))
  let bent=false
  for(const q of list){
    const [x,z]=q.seat,gap=q.r+2.2,[a,b]=[out[0],out.at(-1)],l=hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l,nz=(b[0]-a[0])/l
    const side=((a[0]-x)*nx+(a[1]-z)*nz)<0?-1:1
    for(let i=1;i<out.length-1;i++){
      const u=out[i][0]-x,v=out[i][1]-z,along=u*nz-v*nx,off=u*nx+v*nz
      if(abs(along)>=gap||off*side>=Math.sqrt(gap*gap-along*along))continue
      const w=side*Math.sqrt(gap*gap-along*along)
      out[i]=[x+nz*along+nx*w,z-nx*along+nz*w];bent=true
    }
  }
  return bent?out:points
}
