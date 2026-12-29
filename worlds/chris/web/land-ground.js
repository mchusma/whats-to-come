// Where you can walk in a built land: round to the north, straight down to the
// beach in the south, minus the boxes that solid() put there. Boxes overlap freely and there can be hundreds, so a tapped path
// is found on a one metre grid and then pulled straight.
import {mapPoint} from './neighborhood.js'

export const radius=80
const body=.35
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
// Local metres to the painted plane and back. The middle of a land sits where
// Balboa's promenade does, so both share one set of coordinates.
export const point=(x,z)=>mapPoint(x,z-62)
export const local=([x,y])=>[(x-800)/50,(y-612)/50]

// The waterline: the sea is everywhere south of z=coast(x). Every land has the
// same one. The ground shader in land-terrain.js says it again in GLSL.
export const coast=x=>60+2*Math.sin(x*.043+.6)+.9*Math.sin(x*.117+2)-.0022*Math.max(0,Math.abs(x)-90)**2
// How far past the edge of the land a place is, the sea aside. Below 0 is inside.
export const beyond=(x,z)=>z<0?Math.hypot(x,z)-radius:Math.abs(x)-radius
const edge=.25
// A place without a coast is a plain circle.
const past=(x,z,shore)=>shore?beyond(x,z):Math.hypot(x,z)-radius
const away=(x,z,shore)=>past(x,z,shore)>.01||shore&&z>coast(x)-edge+.01
function inward(x,z,shore){
  if(z<0||!shore){const far=Math.hypot(x,z);if(far>radius){x*=radius/far;z*=radius/far}}
  else x=clamp(x,-radius,radius)
  return [x,shore?Math.min(z,coast(x)-edge):z]
}

export function landGround(shore=true){
  const outside=(x,z)=>away(x,z,shore)
  let holes=[],grid=null,decks=[],half=radius,size=2*radius+1
  // Piers, bridges and floating islands: ground you can stand on past the shore.
  const onDeck=(d,x,z,pad=.05)=>{
    const u=(x-d.x)*d.c+(z-d.z)*d.s,v=(z-d.z)*d.c-(x-d.x)*d.s
    return Math.abs(u)<=d.w+pad&&Math.abs(v)<=d.d+pad
  }
  function top(d,x,z){
    const u=(x-d.x)*d.c+(z-d.z)*d.s,v=(z-d.z)*d.c-(x-d.x)*d.s
    // Along the longer side, from its north or west end to the other.
    const t=clamp(d.d>=d.w?(v/d.d+1)/2:(u/d.w+1)/2,0,1)
    return d.y[0]+(d.y[1]-d.y[0])*t+d.rise*(1-(2*t-1)**2)
  }
  function height(x,z){
    let y=null
    for(const d of decks)if(onDeck(d,x,z))y=Math.max(y??-9,top(d,x,z))
    return y
  }
  const off=(x,z)=>outside(x,z)&&!decks.some(d=>onDeck(d,x,z))
  // The closest place on land or on a deck.
  function ashore(x,z){
    if(!off(x,z))return [x,z]
    let best=inward(x,z,shore),near=Math.hypot(best[0]-x,best[1]-z)
    for(const d of decks){
      const u=clamp((x-d.x)*d.c+(z-d.z)*d.s,-d.w,d.w),v=clamp((z-d.z)*d.c-(x-d.x)*d.s,-d.d,d.d)
      const p=[d.x+u*d.c-v*d.s,d.z+u*d.s+v*d.c],far=Math.hypot(p[0]-x,p[1]-z)
      if(far<near){near=far;best=p}
    }
    return best
  }
  // A line that leaves the land, or a deck, by more than a toe.
  const slack=.6
  const swims=([x,z],[u,v])=>{
    if(z<56&&v<56&&!outside(x,z)&&!outside(u,v))return false
    const n=Math.ceil(Math.hypot(u-x,v-z)/.4)
    for(let i=1;i<n;i++){
      const a=x+(u-x)*i/n,b=z+(v-z)*i/n
      if((shore&&b>coast(a)+slack||past(a,b,shore)>slack)&&!decks.some(d=>onDeck(d,a,b,.35)))return true
    }
    return false
  }
  const inBox=(h,x,z,pad=0)=>{
    const dx=x-h.x,dz=z-h.z
    return Math.abs(dx*h.c+dz*h.s)<h.w+pad&&Math.abs(dz*h.c-dx*h.s)<h.d+pad
  }
  const blocked=(x,z)=>off(x,z)||holes.some(h=>inBox(h,x,z,-.001))
  function cells(){
    if(grid)return grid
    grid=new Uint8Array(size*size)
    for(let j=0;j<size;j++)for(let i=0;i<size;i++)if(outside(i-half,j-half)&&!decks.some(d=>onDeck(d,i-half,j-half,.3)))grid[j*size+i]=1
    // A little wider than the box, so a thin wall can't fall between cells.
    for(const h of holes){
      const r=Math.hypot(h.w,h.d)+.2
      for(let z=Math.max(-half,Math.ceil(h.z-r));z<=Math.min(half,h.z+r);z++)
        for(let x=Math.max(-half,Math.ceil(h.x-r));x<=Math.min(half,h.x+r);x++)
          if(inBox(h,x,z,.15))grid[(z+half)*size+x+half]=1
    }
    return grid
  }
  // The closest open cell, looking outward in rings.
  function open(x,z,sees){
    const g=cells(),u=Math.round(clamp(x,-half,half))+half,v=Math.round(clamp(z,-half,half))+half
    for(let r=0;r<size;r++){
      let best=-1,near=Infinity
      for(let j=v-r;j<=v+r;j++)for(let i=u-r;i<=u+r;i+=j===v-r||j===v+r?1:Math.max(1,2*r)){
        if(i<0||j<0||i>=size||j>=size||g[j*size+i])continue
        const d=Math.hypot(i-half-x,j-half-z)
        if(d<near&&(!sees||r>3||straight([x,z],[i-half,j-half]))){near=d;best=j*size+i}
      }
      if(best>=0)return best
    }
    return -1
  }
  function settle(x,z){
    ;[x,z]=ashore(x,z)
    for(let n=0;n<6;n++){
      const h=holes.find(h=>inBox(h,x,z,-.001))
      if(!h)return off(x,z)?fallback(x,z):[x,z]
      const dx=x-h.x,dz=z-h.z
      let u=dx*h.c+dz*h.s,v=dz*h.c-dx*h.s
      if(h.w-Math.abs(u)<h.d-Math.abs(v))u=u<0?-h.w:h.w
      else v=v<0?-h.d:h.d
      x=h.x+u*h.c-v*h.s;z=h.z+u*h.s+v*h.c
    }
    return blocked(x,z)?fallback(x,z):[x,z]
  }
  function fallback(x,z){
    const cell=open(x,z)
    return cell<0?[0,0]:[cell%size-half,Math.floor(cell/size)-half]
  }
  // How far along a line the first box is, from 0 to 1.
  function enter(h,[x,z],[u,v]){
    const ax=(x-h.x)*h.c+(z-h.z)*h.s,az=(z-h.z)*h.c-(x-h.x)*h.s
    const dx=(u-x)*h.c+(v-z)*h.s,dz=(v-z)*h.c-(u-x)*h.s
    let lo=0,hi=1
    for(const [a,d,half] of [[ax,dx,h.w-.002],[az,dz,h.d-.002]]){
      if(Math.abs(d)<1e-9){if(Math.abs(a)>=half)return 1;continue}
      const p=(-half-a)/d,q=(half-a)/d
      lo=Math.max(lo,Math.min(p,q));hi=Math.min(hi,Math.max(p,q))
      if(lo>=hi)return 1
    }
    return lo
  }
  const straight=(a,b)=>!holes.some(h=>enter(h,a,b)<1)&&!swims(a,b)
  function route(from,to){
    const a=settle(...from),b=settle(...to)
    if(straight(a,b))return [b]
    const g=cells(),start=open(...a,true),goal=open(...b,true)
    if(start<0||goal<0)return [b]
    const gx=goal%size,gz=Math.floor(goal/size)
    const cost=new Float32Array(size*size).fill(Infinity),via=new Int32Array(size*size).fill(-1)
    const heap=[]
    const push=(n,f)=>{
      let i=heap.push([f,n])-1
      while(i){const p=(i-1)>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p}
    }
    const pop=()=>{
      const top=heap[0],last=heap.pop()
      if(heap.length){
        heap[0]=last
        for(let i=0;;){
          let k=2*i+1
          if(k>=heap.length)break
          if(heap[k+1]?.[0]<heap[k][0])k++
          if(heap[i][0]<=heap[k][0])break
          ;[heap[k],heap[i]]=[heap[i],heap[k]];i=k
        }
      }
      return top[1]
    }
    cost[start]=0;push(start,0)
    let found=start,closest=Infinity
    const done=new Uint8Array(size*size)
    while(heap.length){
      const n=pop()
      if(done[n])continue
      done[n]=1
      const x=n%size,z=Math.floor(n/size),left=Math.hypot(x-gx,z-gz)
      // Somewhere walled in: go as near as the ground allows.
      if(left<closest){closest=left;found=n}
      if(n===goal)break
      for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
        const u=x+i,v=z+j,m=v*size+u
        if((!i&&!j)||u<0||v<0||u>=size||v>=size||g[m]||done[m])continue
        if(i&&j&&(g[z*size+u]||g[v*size+x]))continue
        const c=cost[n]+(i&&j?1.414:1)
        if(c<cost[m]){cost[m]=c;via[m]=n;push(m,c+Math.hypot(u-gx,v-gz))}
      }
    }
    const trail=[]
    for(let n=found;n!==-1;n=via[n])trail.unshift([n%size-half,Math.floor(n/size)-half])
    if(found===goal)trail.push(b)
    const path=[]
    let at=a
    while(trail.length){
      let i=trail.length-1
      while(i>0&&!straight(at,trail[i]))i--
      at=trail[i];path.push(at);trail.splice(0,i+1)
    }
    return path
  }
  return {
    set(boxes,walks=[],beach=shore){
      shore=beach
      decks=walks.map(({x,z,w,d,turn=0,y=0,rise=0})=>({x,z,w:w/2,d:d/2,c:Math.cos(turn),s:Math.sin(turn),y:[y].flat().length>1?y:[+y,+y],rise}))
      half=Math.min(180,Math.ceil(decks.reduce((n,d)=>Math.max(n,Math.abs(d.x)+Math.hypot(d.w,d.d)+1,Math.abs(d.z)+Math.hypot(d.w,d.d)+1),radius)));size=2*half+1
      // What a deck is made of does not block it. Its railings do.
      holes=boxes.filter(b=>!decks.some(d=>onDeck(d,b.x,b.z)&&(b.top??3)<=Math.max(...d.y)+d.rise+.35)).map(({x,z,w,d,turn=0,top=3})=>({x,z,w:w/2+body,d:d/2+body,c:Math.cos(turn),s:Math.sin(turn),top}))
      grid=null
    },
    settle,blocked,
    // How high the deck under a place is, or null on plain ground.
    height,
    // How much of the way from the hero to the camera is open.
    sight(from,to,height){return holes.reduce((t,h)=>h.top<height?t:Math.min(t,enter(h,from,to)),1)},
    project:p=>point(...settle(...local(p))),
    route:(a,b)=>route(local(a),local(b)).map(q=>point(...q))
  }
}
