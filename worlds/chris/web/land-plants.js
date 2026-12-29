// Shapes for trees, plants and stones, grown once from a seed and shared by
// every land. Leaves are small real blades, so nothing needs a see-through
// picture. `near` is for close up, `far` has a fifth of the triangles.
import * as T from './vendor/three.js'

const tau=2*Math.PI,V=(x,y,z)=>new T.Vector3(x,y,z)
export const seeded=n=>{let a=n*2654435761>>>0;return ()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

// Collects triangles with a color, for materials that read vertex colors.
function mesh(){
  const at=[],normal=[],shade=[],index=[]
  return {at,index,
    point(p,n,c){at.push(p.x,p.y,p.z);normal.push(n.x,n.y,n.z);shade.push(...c);return at.length/3-1},
    done(smooth){
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(at,3))
      g.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
      g.setAttribute('color',new T.Float32BufferAttribute(shade,3))
      g.setIndex(index)
      if(smooth)g.computeVertexNormals()
      g.computeBoundingSphere();g.computeBoundingBox()
      return g
    }}
}
const grey=n=>[n,n,n]
// A tapering limb through a list of [point, radius].
function limb(m,line,sides=7,c=1,ribs=0){
  const side=V(),up=V(),dir=V(),p=V(),n=V()
  let first
  line.forEach(([at,r],i)=>{
    dir.subVectors((line[i+1]??line[i])[0],(line[i-1]??line[i])[0]).normalize()
    side.set(0,0,1);if(Math.abs(dir.z)>.9)side.set(1,0,0)
    up.crossVectors(side,dir).normalize();side.crossVectors(dir,up)
    for(let k=0;k<=sides;k++){
      const a=k/sides*tau,rib=ribs?1+.1*Math.cos(a*ribs):1
      n.copy(up).multiplyScalar(Math.cos(a)).addScaledVector(side,Math.sin(a))
      p.copy(at).addScaledVector(n,r*rib)
      const j=m.point(p,n,grey(ribs?c*(.7+.5*(rib-.9)*5):c));first??=j
      if(i&&k){const q=j-sides-1;m.index.push(q-1,j-1,q,q,j-1,j)}
    }
  })
}
// One leaf, folded a little along its middle.
function leaf(m,p,out,long,wide,rand,c){
  const along=V(rand()-.5,rand()-.65,rand()-.5).addScaledVector(out,.5).normalize()
  const side=V().crossVectors(along,out);if(side.lengthSq()<.01)side.set(1,0,0);side.normalize()
  const n=V().copy(out).multiplyScalar(.75).add(V(0,.45,0)).normalize()
  const a=m.point(p,n,c.map(v=>v*.8)),tip=m.point(V().copy(p).addScaledVector(along,long),n,c)
  const mid=V().copy(p).addScaledVector(along,long*.45).addScaledVector(out,wide*.2)
  const l=m.point(V().copy(mid).addScaledVector(side,wide*.5),n,c),r=m.point(mid.addScaledVector(side,-wide*.5),n,c)
  m.index.push(a,l,tip,a,tip,r)
}
// A cloud of leaves: denser at the skin, darker inside and underneath.
function cloud(m,rand,at,[rx,ry,rz],n,long,wide,{base=.42,flat=0}={}){
  const out=V(),p=V()
  for(let i=0;i<n;i++){
    const y=1-2*(i+.5)/n,a=i*2.39996+rand(),s=Math.sqrt(1-y*y)
    out.set(Math.cos(a)*s,y,Math.sin(a)*s)
    const deep=1-.5*rand()**2.2
    p.set(at.x+out.x*rx*deep,at.y+out.y*ry*deep*(flat&&y<0?flat:1),at.z+out.z*rz*deep)
    const light=(base+(1-base)*(.5+.5*y))*(.55+.45*deep)*(.82+.36*rand())
    out.set(out.x/rx,out.y/ry,out.z/rz).normalize()
    leaf(m,p,out,long*(.75+.5*rand()),wide*(.75+.5*rand()),rand,[light*(.96+.1*rand()),light,light*(.9+.14*rand())])
  }
}
const kinds={
  oak:{high:3,trunk:.3,limbs:7,reach:2.5,rise:1.5,puff:[1.65,1.25],leaf:[.3,.17],leaves:'#567f36',bark:'#6e5a48',crown:1.6},
  maple:{high:2.9,trunk:.24,limbs:7,reach:1.9,rise:1.9,puff:[1.4,1.25],leaf:[.3,.24],leaves:'#c8662c',bark:'#6d5a4c',crown:2},
  blossom:{high:2,trunk:.2,limbs:8,reach:2.3,rise:1.35,puff:[1.2,.85],leaf:[.115,.12],leaves:'#eab4c8',bark:'#5a4440',crown:1.1,thick:2.2},
  birch:{high:4.3,trunk:.14,limbs:9,reach:1.2,rise:1.8,puff:[.95,1.1],leaf:[.2,.14],leaves:'#8fa84a',bark:'#d8d3c6',crown:2.2},
  acacia:{high:3.4,trunk:.2,limbs:9,reach:3.2,rise:1.25,puff:[1.5,.42],leaf:[.18,.1],leaves:'#83893f',bark:'#75604a',crown:1.35,thick:1.25,flat:.35},
  olive:{high:1.7,trunk:.26,limbs:7,reach:1.6,rise:1.3,puff:[1.15,.95],leaf:[.22,.07],leaves:'#8c9a72',bark:'#77695a',crown:1.3,thick:1.35},
  dead:{high:2.4,trunk:.18,limbs:8,reach:1.7,rise:1.6,bark:'#93816c',crown:1.6}
}
function broadleaf(k,seed,far){
  const rand=seeded(seed),wood=mesh(),leaves=mesh(),lean=V(rand()-.5,0,rand()-.5).multiplyScalar(k.high*.14)
  const top=V(lean.x,k.high,lean.z),sides=far?4:8
  limb(wood,[[V(0,-.2,0),k.trunk*1.65],[V(0,.25,0),k.trunk*1.12],[V(lean.x*.3,k.high*.5,lean.z*.2),k.trunk*.86],[top,k.trunk*.62]],sides)
  const ends=[V(top.x,top.y+k.crown,top.z)]
  for(let i=0;i<k.limbs;i++){
    const a=i*2.4+rand()*.6,r=k.reach*(.62+.42*rand()),start=.62+.38*rand()
    const from=V(lean.x*start,k.high*start,lean.z*start),to=V(top.x+Math.cos(a)*r,k.high*start+k.rise*(.65+.6*rand()),top.z+Math.sin(a)*r)
    ends.push(to)
    const mid=V().lerpVectors(from,to,.5);mid.y-=.16*r
    limb(wood,[[from,k.trunk*.42],[mid,k.trunk*.27],[to,.025]],far?3:5)
    if(!far)for(let j=0;j<(k.puff?2:4);j++){
      const b=V().lerpVectors(mid,to,.2+.7*rand()),c=V(b.x+(rand()-.5)*1.3,b.y+.35+rand()*.7,b.z+(rand()-.5)*1.3)
      limb(wood,[[b,k.trunk*.14],[c,.012]],3)
    }
  }
  limb(wood,[[top,k.trunk*.6],[ends[0],.03]],far?3:5)
  if(k.puff){
    const [w,h]=k.puff,n=Math.round((far?85:270)*(k.thick??1)),big=far?1.6:.94
    for(const at of ends){
      const s=.85+.35*rand()
      cloud(leaves,rand,at,[w*s,h*s,w*s],n,k.leaf[0]*big,k.leaf[1]*big*1.15,{flat:k.flat})
    }
  }
  return {wood:wood.done(),leaves:leaves.at.length?leaves.done():null}
}
function conifer(seed,far,column){
  const rand=seeded(seed),wood=mesh(),leaves=mesh(),high=column?6.4:8.2
  limb(wood,[[V(0,-.2,0),.24],[V(0,high*.5,0),.13],[V(0,high*.97,0),.02]],far?4:7)
  if(column){
    for(let i=0;i<9;i++){
      const u=i/8,w=.82*Math.sin(Math.PI*Math.min(.96,.18+.8*u))**.7
      cloud(leaves,rand,V(0,.7+u*5.4,0),[w,.68,w],far?26:120,far?.5:.26,far?.26:.1,{base:.55})
    }
    return {wood:wood.done(),leaves:leaves.done()}
  }
  // Whorls of drooping boughs, thick with needles on every side.
  const rows=far?9:19,p=V(),out=V(),n1=V(),side=V()
  for(let i=0;i<rows;i++){
    const u=i/(rows-1),y=1+u*(high-1.15),r=2.2*(1-u)**.9+.13,n=Math.max(4,Math.round((far?7:11)*(1-u*.45)))
    for(let k=0;k<n;k++){
      const a=k/n*tau+i*1.1+rand()*.4,l=r*(.78+.4*rand()),dir=V(Math.cos(a),.12-.42*(1-u)-.1*rand(),Math.sin(a)).normalize(),end=V(0,y,0).addScaledVector(dir,l)
      if(!far&&u<.75)limb(wood,[[V(0,y,0),.035],[end,.008]],3,.8)
      const sprays=Math.max(3,Math.round(l*(far?4:15)))
      for(let j=0;j<sprays;j++){
        const t=(j+.7)/sprays,s=j%2?1:-1,light=(.4+.6*t)*(.75+.4*rand())*(.8+.3*u),big=(far?.85:.4)*(1.15-.45*t)
        p.set(0,y,0).addScaledVector(dir,l*t)
        out.set(dir.x-dir.z*s*1.1,(rand()-.62)*.95,dir.z+dir.x*s*1.1).normalize()
        n1.set(dir.x*.7,.75+(rand()-.5)*.5,dir.z*.7).normalize()
        side.set(rand()-.5,rand()-.5,rand()-.5).cross(out).normalize().multiplyScalar(big*(far?.34:.26))
        const c=[light,light,light*.94]
        const A=leaves.point(V().copy(p).add(side),n1,c),B=leaves.point(V().copy(p).sub(side),n1,c),C=leaves.point(V().copy(p).addScaledVector(out,big).add(V(0,-big*.18,0)),n1,c.map(v=>v*1.25))
        leaves.index.push(A,B,C)
      }
    }
  }
  return {wood:wood.done(),leaves:leaves.done()}
}
function palmTree(seed,far){
  const rand=seeded(seed),wood=mesh(),leaves=mesh(),bend=(rand()-.3)*1.5,line=[]
  for(let i=0;i<=(far?4:12);i++){const u=i/(far?4:12);line.push([V(bend*u*u,u*6.2-.2*(1-u),0),.2-.07*u+(u?0:.09)+(i%2&&!far?.012:0)])}
  limb(wood,line,far?5:9)
  const fronds=far?11:20,joints=far?4:9
  for(let i=0;i<fronds;i++){
    const a=i*2.4+rand()*.3,lift=1.05-1.5*(i/fronds),l=2.2+rand()*.6,c=.68+.36*rand()-(i/fronds)*.12
    let p=V(bend,6.05,0),tilt=lift
    for(let j=0;j<joints;j++){
      const t=j/joints,step=l/joints,q=V(p.x+Math.cos(a)*Math.cos(tilt)*step,p.y+Math.sin(tilt)*step,p.z+Math.sin(a)*Math.cos(tilt)*step)
      // Leaflets hang from both sides of the rib.
      for(let g=0;g<(far?1:2);g++)for(const s of [-1,1]){
        const from=V().lerpVectors(p,q,g*.5),wide=.62*Math.sin(Math.PI*Math.min(.97,.16+t*.82)),n=V(0,.92,0).add(V(-Math.sin(a)*s*.35,0,Math.cos(a)*s*.35)).normalize()
        const tip=V(from.x-Math.sin(a)*s*wide+Math.cos(a)*.24,from.y-wide*.42-.05,from.z+Math.cos(a)*s*wide+Math.sin(a)*.24)
        const next=V().lerpVectors(p,q,g*.5+(far?1:.4))
        const A=leaves.point(from,n,grey(c*.75)),B=leaves.point(next,n,grey(c*.8)),C=leaves.point(tip,n,grey(c*1.1))
        leaves.index.push(A,B,C)
      }
      p=q;tilt-=(.24+.1*rand())*9/joints
    }
  }
  return {wood:wood.done(),leaves:leaves.done()}
}
function saguaro(seed,far){
  const rand=seeded(seed),m=mesh(),sides=far?8:48,ribs=far?0:12,high=3.3+rand()*1.3
  const tower=(x,z,y0,y1,r,bow)=>{
    const line=[]
    if(bow)line.push([V(x*.12,y0,z*.12),r*.7],[V(x*.6,y0+.03,z*.6),r*.92],[V(x*.93,y0+.16,z*.93),r])
    const n=far?2:5
    for(let i=0;i<=n;i++)line.push([V(x,y0+(bow?.42:0)+(y1-y0-(bow?.42:0))*(i/n)*.93,z),r*(1+.06*Math.sin(i))])
    line.push([V(x,y1-r*.24,z),r*.74],[V(x,y1,z),.015])
    limb(m,line,bow&&!far?36:sides,1,ribs&&(bow?9:12))
  }
  tower(0,0,-.2,high,.3)
  const arms=1+Math.floor(rand()*3)
  for(let i=0;i<arms;i++){
    const a=i*2.5+rand(),y=1.1+rand()*.9
    tower(Math.cos(a)*.78,Math.sin(a)*.78,y,y+1.05+rand()*.8,.18,true)
  }
  return {body:m.done(!far)}
}
function shrub(seed,far,low){
  const rand=seeded(seed),leaves=mesh(),n=low?5:4
  for(let i=0;i<n;i++){
    const a=i*2.4,r=i?low?.36:.42:0
    cloud(leaves,rand,V(Math.cos(a)*r,low?.2:.48+.1*rand(),Math.sin(a)*r),low?[.36,.26,.36]:[.55,.5,.55],far?16:low?80:120,low?.12:.17,low?.045:.09,{base:.36})
  }
  return {leaves:leaves.done()}
}
export const looks={
  oak:{leaves:kinds.oak.leaves,bark:kinds.oak.bark},maple:kinds.maple,blossom:kinds.blossom,birch:kinds.birch,acacia:kinds.acacia,olive:kinds.olive,dead:kinds.dead,
  pine:{leaves:'#4a7048',bark:'#6f5443'},cypress:{leaves:'#40623a',bark:'#6b5644'},palm:{leaves:'#6c9440',bark:'#8b7761',leaf:'palm'},
  cactus:{body:'#7f9a68'},bush:{leaves:'#5e8540'},heather:{leaves:'#9a6fa8'}
}
const grown=new Map()
// Two versions of each, so a wood does not repeat itself.
export function plant(kind,variant){
  const id=kind+variant
  if(!grown.has(id)){
    const make=far=>{
      const seed=variant*31+7
      if(kind==='pine'||kind==='cypress')return conifer(seed,far,kind==='cypress')
      if(kind==='palm')return palmTree(seed,far)
      if(kind==='cactus')return saguaro(seed,far)
      if(kind==='bush'||kind==='heather')return shrub(seed,far,kind==='heather')
      return broadleaf(kinds[kind],seed,far)
    }
    grown.set(id,{near:make(false),far:make(true)})
  }
  return grown.get(id)
}

// A boulder: a ball cut by a few flat breaks, then worn.
export function boulder(seed,detail=9,flat=.72){
  const rand=seeded(seed+100),raw=new T.IcosahedronGeometry(1,detail),p=raw.attributes.position,v=V(),cuts=[]
  for(let i=0;i<13;i++){
    const y=rand()*2-1,a=rand()*tau,s=Math.sqrt(1-y*y)
    cuts.push([V(Math.cos(a)*s,y,Math.sin(a)*s),.6+.3*rand()])
  }
  const seen=new Map(),at=[],index=[]
  for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i)
    const key=[v.x,v.y,v.z].map(n=>Math.round(n*4096)).join()
    if(!seen.has(key)){
      for(const [n,d] of cuts){const over=v.dot(n)-d;if(over>0)v.addScaledVector(n,-over*.9)}
      const rough=1+.035*Math.sin(v.x*7+seed)*Math.sin(v.y*8.3)*Math.sin(v.z*7.7)+.014*Math.sin(v.x*21+v.y*17)*Math.sin(v.z*23+seed)
      v.multiplyScalar(rough)
      seen.set(key,at.length/3);at.push(v.x,v.y*flat,v.z)
    }
    index.push(seen.get(key))
  }
  raw.dispose()
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setIndex(index);g.computeVertexNormals();g.computeBoundingBox()
  return g
}
// A squared-off field stone, one unit on each side.
export function fieldStone(seed){
  const rand=seeded(seed+300),g=new T.BoxGeometry(1,1,1,2,2,2),p=g.attributes.position,v=V(),moved=new Map()
  for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i)
    const key=[v.x,v.y,v.z].join()
    if(!moved.has(key)){
      const edge=[v.x,v.y,v.z].filter(n=>Math.abs(n)>.4).length
      moved.set(key,V(v.x,v.y,v.z).multiplyScalar(edge===3?.88:edge===2?.95:1.02).add(V((rand()-.5)*.1,(rand()-.5)*.1,(rand()-.5)*.1)))
    }
    v.copy(moved.get(key));p.setXYZ(i,v.x,v.y,v.z)
  }
  g.computeVertexNormals()
  return g
}
// A handful of blades from one root. Color runs dark to light, root to tip.
export function tuft(seed,blades=7,joints=2){
  const rand=seeded(seed+500),m=mesh()
  for(let i=0;i<blades;i++){
    const a=rand()*tau,r=.1*rand(),lean=.12+.34*rand(),high=.6+.4*rand(),w=.016+.012*rand(),turn=rand()*tau
    let last
    for(let j=0;j<=joints;j++){
      const t=j/joints,x=Math.cos(a)*(r+lean*t*t*high),z=Math.sin(a)*(r+lean*t*t*high),y=high*t*(1-.12*t),c=grey(.58+.62*t)
      const n=V(Math.cos(a)*.25,.95,Math.sin(a)*.25),wide=w*(1-t)
      if(j===joints){const k=m.point(V(x,y,z),n,c);m.index.push(last[0],last[1],k);break}
      const now=[m.point(V(x-Math.cos(turn)*wide,y,z-Math.sin(turn)*wide),n,c),m.point(V(x+Math.cos(turn)*wide,y,z+Math.sin(turn)*wide),n,c)]
      if(last)m.index.push(last[0],last[1],now[0],now[0],last[1],now[1])
      last=now
    }
  }
  return m.done()
}
// Three stems with five petals each. The stems are kept green by the maker of the patch.
export function blooms(seed){
  const rand=seeded(seed+700),stems=mesh(),petals=mesh()
  for(let i=0;i<3;i++){
    const a=rand()*tau,x=Math.cos(a)*.13,z=Math.sin(a)*.13,h=.3+.2*rand(),turn=rand()*tau
    const A=stems.point(V(x*.4-.007,0,z*.4),V(0,1,0),grey(.6)),B=stems.point(V(x*.4+.007,0,z*.4),V(0,1,0),grey(.6)),C=stems.point(V(x,h,z),V(0,1,0),grey(1.1))
    stems.index.push(A,B,C)
    for(let k=0;k<5;k++){
      const b=turn+k/5*tau,o=petals.point(V(x,h,z),V(0,1,0),grey(.72)),far=.065,wide=.42
      const l=petals.point(V(x+Math.cos(b-wide)*far*.8,h+.02,z+Math.sin(b-wide)*far*.8),V(0,1,0),grey(1)),t=petals.point(V(x+Math.cos(b)*far,h+.014,z+Math.sin(b)*far),V(0,1,0),grey(1.1)),r=petals.point(V(x+Math.cos(b+wide)*far*.8,h+.02,z+Math.sin(b+wide)*far*.8),V(0,1,0),grey(1))
      petals.index.push(o,t,l,o,r,t)
    }
  }
  return {stems:stems.done(),petals:petals.done()}
}
