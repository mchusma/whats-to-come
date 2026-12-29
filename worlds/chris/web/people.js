import * as T from './vendor/three.js'
import {clayField,wrap,thin} from './clay-body.js'

// Everyone in Chris World is a lump of plasticine. A kind is an outline:
// what is stuck to the body, where the face goes, how high the arms sit.
// Colors, eyes, mouths, spots and hats are chosen one creature at a time.
// Sizes are in cm and the feet stand on zero.
const pair=make=>[-1,1].map(make)
// The usual family: chubby, square across the top, belly out.
function chubby({w=43,h=112,top=.86,ears=[],...rest}={}){
  return {
    lumps:[['egg',0,1,0,h*.42,0,w,h*.32,w*.8],['block',0,26,0,h*.71,0,w*top,h*.28,w*.68,w*.44],...ears],
    look:[h*.78,w*.31,w*.285],mouth:[h*.555,w*.41],crown:h*.99,head:w*top*2.05,
    arm:[w*.86,h*.6,1,h*.45,w*.235],legs:[w*.5,w*.36],belly:[h*.3,w*.64,h*.2],waist:[h*.36,w,w*.8],...rest
  }
}
const round=(x,y,r,k=9)=>pair(s=>['egg',0,k,s*x,y,-1,r,r*1.02,r*.72])
const point=(x,y,u,v,r,k=12)=>pair(s=>['roll',0,k,s*x,y,-2,r,s*u,v,-2,1.8])

export const kinds={
  bear:chubby({ears:round(30,111,12.5)}),
  cat:chubby({w:40,h:114,ears:point(24,106,33,146,14)}),
  bunny:chubby({w:33,h:92,ears:point(13,86,20,136,8.6,7).map(e=>[...e.slice(0,-1),7.4]),look:[70,11.5,11]}),
  frog:chubby({w:45,h:106,top:.92,ears:round(24,103,17,14),look:[104,24,14],mouth:[72,17]}),
  plain:chubby({w:42,h:118,top:.8}),
  imp:chubby({w:39,h:104,top:.8,ears:point(20,98,41,127,10,10)}),
  // Big-eared, floppy-eared and extra wide cousins.
  mouse:chubby({w:36,h:98,ears:round(33,104,20,6)}),
  pup:chubby({w:42,h:116,ears:pair(s=>['roll',0,8,s*31,108,0,10,s*47,76,5,13])}),
  hippo:chubby({w:55,h:116,top:.8,ears:round(27,113,8.5),look:[92,15,13]}),
  // And now and then a surprise.
  ball:{lumps:[['egg',0,1,0,63,0,50,48,45]],look:[79,15.5,14.5],mouth:[52,18],crown:111,head:82,
    arm:[45,62,0,46,10],legs:[22,13],belly:[42,32,24],waist:[56,50,45]},
  pear:{lumps:[['egg',0,1,0,49,0,50,41,43],['egg',0,40,1,103,0,29,37,27]],look:[110,11.5,11.5],mouth:[86,12.5],crown:139,head:56,
    arm:[34,76,1,52,9.5],legs:[23,15],belly:[46,33,25],waist:[48,49,42]},
  drop:{lumps:[['egg',0,1,0,53,0,47,44,41],['roll',0,34,0,88,0,26,1,122,0,11],['roll',0,12,1,122,0,11,13,144,0,3]],look:[78,13.5,13],mouth:[53,16],crown:140,head:30,
    arm:[41,60,0,48,9.5],legs:[21,14],belly:[38,30,20],waist:[50,47,41]},
  dumpling:{lumps:[['egg',0,1,0,44,0,61,35,50],['roll',0,20,0,74,0,15,4,86,0,10],['egg',0,5,5,93,0,12,9,11]],look:[60,17,14],mouth:[37,18],crown:96,head:32,
    arm:[53,48,2,42,10],legs:[27,14],belly:[28,38,14],waist:[40,60,49]},
  egg:{lumps:[['egg',0,1,0,73,0,44,64,40],...point(19,118,35,146,8,10)],look:[96,14,13],mouth:[70,16],crown:137,head:62,
    arm:[41,70,0,50,9.6],legs:[20,14],belly:[46,31,26],waist:[56,43,39]},
  block:{lumps:[['block',0,1,0,66,0,46,55,35,12]],look:[92,14.5,14],mouth:[63,18],crown:120,head:78,
    arm:[43,66,0,48,10.5],legs:[25,14],belly:[40,32,24],waist:[46,49,38]},
  star:{lumps:[['egg',0,1,0,72,0,37,37,26],...[90,18,162,234,306].map(a=>{
    const c=Math.cos(a/57.3),s=Math.sin(a/57.3)
    return ['roll',0,15,c*20,72+s*20,0,20,c*(a>200?52:61),74+s*61,0,7]})],look:[84,13.5,12.5],mouth:[61,15],crown:136,head:26,
    arm:[43,80,2,40,8.6],legs:[33,12],belly:[54,22,16],waist:[62,36,26],bare:true},
  mushroom:{lumps:[['roll',0,1,0,42,0,34,0,86,0,26],['egg',0,4,0,111,0,63,33,57],['egg',0,14,0,122,0,44,34,40]],look:[78,12.5,12],mouth:[56,14],crown:152,head:50,
    arm:[31,58,0,46,9],legs:[18,14],belly:[36,22,16],waist:[44,35,34],cap:89,bare:true},
  cactus:{lumps:[['roll',0,1,0,50,0,35,0,103,0,31],
    ...[[0,140,0],[21,133,2],[-21,133,2],[35,116,-3],[-35,116,-3],[38,74,-14],[-38,74,-14],[34,42,-16],[-34,42,-16],[12,130,-22],[-13,122,-27],[14,92,-37],[-15,68,-39],[8,44,-38]].map(([x,y,z],i)=>
      ['roll',0,4,x*.72,102+(y-102)*.76,z*.72,8,x*1.3,102+(y-102)*1.27,z*1.32,2])],look:[104,12.5,12.5],mouth:[80,15],crown:134,head:40,
    arm:[32,72,1,46,9],legs:[18,14],belly:[50,24,22],waist:[52,35,35],bare:true},
  noodle:{lumps:[['roll',0,1,0,48,0,23,2,140,0,20],...round(15,157,8,6)],look:[138,9.5,10.5],mouth:[118,11.5],crown:160,head:38,
    arm:[20,104,0,64,7.4],legs:[12.5,12],belly:[62,14,28],waist:[62,23,23]},
  longneck:{lumps:[['egg',0,1,0,48,0,47,36,41],['roll',0,24,0,72,-2,17,4,122,0,13],['egg',0,14,4,136,4,29,22,25],...point(15,150,22,167,5,6).map(e=>[...e.slice(0,-1),5])],
    look:[142,12.5,11.5],mouth:[124,13],crown:156,head:44,middle:4,
    arm:[39,58,2,46,9.6],legs:[22,14],belly:[42,31,22],waist:[46,46,40]},
  // Rolled strings, wound from the feet up.
  coil:{lumps:[['egg',0,1,0,68,0,34,58,30],...[17,38,60,82,103,121].map((y,i)=>['ring',0,3,0,y,0,[27,33,34,31,25,13][i],[24,30,31,28,22,11][i],11.6])],look:[93,13,13],mouth:[64,15],crown:131,head:44,
    arm:[43,70,0,48,9.6],legs:[19,14],belly:[44,28,20],waist:[56,45,42],bare:true},
  // Fat strands stuck on all over, but not over the eyes.
  fuzzy:{lumps:[['egg',0,1,0,61,0,42,49,38],...Array.from({length:58},(_,i)=>{
    const y=1-2*(i+.5)/58,r=Math.sqrt(1-y*y),a=i*2.39996,x=Math.sin(a)*r,z=Math.cos(a)*r
    if(y<-.82||z>.5&&y>-.45&&y<.72)return
    return ['roll',0,3,x*37,61+y*44,z*33,7.4,x*55,61+y*63+(y>0?3:-5),z*50,2.4]}).filter(Boolean)],look:[78,13.5,13.5],mouth:[54,16],crown:116,head:60,
    arm:[41,60,0,50,10],legs:[20,14],belly:[36,26,16],waist:[48,46,42]}
}
export const names=Object.keys(kinds)

// Arms start out from the shoulder and slope down, clear of the belly. The
// shader bends them from there to wherever the mitten needs to be.
const slope=[.79,-.6,.13]
export const reach=k=>[k.arm[0],k.arm[1],k.arm[2],k.arm[3]]
export const mitten=k=>slope.map((n,i)=>k.arm[i]+n*k.arm[3])

const fields=new Map(),meshes=new Map()
function clay(name){
  let f=fields.get(name)
  if(f)return f
  const k=kinds[name],[ax,ay,az,,r]=k.arm,[m,n,o]=mitten(k),[lx,lr]=k.legs
  const parts=[...k.lumps]
  for(const s of [-1,1]){
    const leg=s<0?3:4,arm=s<0?1:2
    // A short thigh, then a foot squashed flat on the ground.
    parts.push(['roll',leg,10,s*lx,lr*1.7,0,lr*.98,s*lx*1.06,lr*.8,3,lr*.9],['egg',leg,7,s*lx*1.08,lr*.62,lr*.42,lr*1.06,lr*.62,lr*1.36])
    parts.push(['roll',arm,11,s*ax*.8,ay+1,az,r*1.12,s*(m-2),n+1,o,r*.92],['egg',arm,5,s*m,n,o,r*1.1,r*1.1,r*1.02])
  }
  f=clayField(parts,names.indexOf(name)+1)
  // Eyes stand well out of the clay.
  const [y,x,size]=k.look,middle=k.middle||0
  f.eyes=[-1,1].map(s=>[middle+s*x,y,f.front(middle+s*x,y)-size*.12,size*(s<0?1.05:.97)])
  f.lip=f.front(middle,k.mouth[0])
  f.belly=f.front(0,k.belly[0])
  // Where a scarf goes: under the chin, and how wide the clay is there.
  const chin=k.mouth[0]-k.mouth[1]*.85-8
  // Outward from the middle, to stop short of the arms.
  let side=6
  while(side<64&&f.field(middle+side,chin,0)<0)side+=1
  f.neck=[chin,side,f.front(middle,chin)]
  // How deep the clay is where each eye would sit if there were only one.
  f.single=[middle,y,f.front(middle,y)-size*.1,size*1.42]
  fields.set(name,f)
  return f
}
export const face=clay

// Level 2 is seen face to face, 1 in the street, 0 far down the promenade.
// All three are cut from the same clay, so nobody changes on approach.
const budget=[[112,6,3],[505,9,4],[5250,22,11]]
// Cutting a skin takes up to a second, so art/people.bin holds them ready
// made. After changing a shape run `node bake-people.js` in this folder.
export function cut(name,level){
  const f=clay(name),[most]=budget[level]
  const box=[-112,-3,-68,112,178,72]
  let skin
  if(level===2){
    const rough=wrap(f,box,9)
    skin=wrap(f,box,9*Math.sqrt(rough.points.length/5000))
    if(skin.points.length>most)skin=thin(skin,most)
  }else skin=thin(wrap(f,box,level?7.4:8.4),most)
  const position=[],normal=[],joint=[],index=skin.faces.flat()
  for(const p of skin.points){
    const id=f.bone(...p)
    position.push(...p);normal.push(...f.slope(...p,level?1.6:3));joint.push(id[0],id[1],0)
  }
  return {position,normal,joint,index}
}
// A number for everything a skin depends on. A shape that no longer matches
// the shelf is cut on the spot, so a stale file is slow but never wrong.
export function stamp(name){
  // Rounded, because sines differ in their last digit from browser to browser.
  const text=JSON.stringify([kinds[name],names.indexOf(name),budget],(k,v)=>typeof v==='number'?+v.toFixed(3):v)+clay+cut+clayField+wrap+thin
  let h=5381
  for(let i=0;i<text.length;i++)h=(h*33^text.charCodeAt(i))>>>0
  return h
}
let shelf
try{
  const r=await fetch(new URL('./art/people.bin',import.meta.url))
  if(r.ok)shelf=await r.arrayBuffer()
}catch{}
// Shapes in the order of `names`, three levels each: stamp, points, corners,
// then positions in 1/128 cm, normals, limb and hold, and the triangles.
const found=new Map()
if(shelf)try{
  const head=new Uint32Array(shelf,0,names.length*3*4)
  names.forEach((name,i)=>{for(let l=0;l<3;l++)found.set(name+l,head.subarray((i*3+l)*4,(i*3+l)*4+4))})
}catch{found.clear()}
function fetchCut(name,level){
  const at=found.get(name+level)
  if(!at||at[0]!==stamp(name))return
  const [,from,points,corners]=at,position=[],normal=[],joint=[]
  const a=new Int16Array(shelf,from,points*8)
  for(let i=0;i<a.length;i+=8){
    position.push(a[i]/128,a[i+1]/128,a[i+2]/128)
    normal.push(a[i+3]/32767,a[i+4]/32767,a[i+5]/32767)
    joint.push(a[i+6],a[i+7]/32767,0)
  }
  return {position,normal,joint,index:[...new Uint16Array(shelf,from+points*16,corners)]}
}
export function creature(name,level){
  const key=name+level
  if(meshes.has(key))return meshes.get(key)
  const f=clay(name),[,around,rows]=budget[level]
  const {position,normal,joint,index}=fetchCut(name,level)||cut(name,level)
  // Two domes, open at the back where the clay holds them. Pupils, lids
  // and glints are painted by the shader.
  f.eyes.forEach((e,i)=>{
    const base=position.length/3,wide=level?1.95:1.8
    for(let r=0;r<=rows;r++)for(let a=0;a<(r?around:1);a++){
      const u=wide*r/rows,v=a/around*Math.PI*2,n=[Math.sin(u)*Math.cos(v),Math.sin(u)*Math.sin(v),Math.cos(u)]
      position.push(...n);normal.push(...n);joint.push(5+i,0,0)
    }
    for(let r=0;r<rows;r++)for(let a=0;a<around;a++){
      const b=(a+1)%around,at=(row,c)=>row?base+1+(row-1)*around+c:base
      if(r)index.push(at(r,a),at(r+1,a),at(r,b),at(r,b),at(r+1,a),at(r+1,b))
      else index.push(base,at(1,a),at(1,b))
    }
  })
  const g=new T.BufferGeometry()
  const put=(n,list)=>g.setAttribute(n,new T.Float32BufferAttribute(list,3))
  put('position',position);put('normal',normal);put('joint',joint)
  g.setIndex(index)
  g.boundingSphere=new T.Sphere(new T.Vector3(0,80,0),160)
  meshes.set(key,g)
  return g
}
