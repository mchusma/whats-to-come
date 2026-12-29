import * as T from './vendor/three.js'
import {surface,daylight} from './daylight.js'
import {model as batch} from './models.js'
import {lettering} from './balboa.js'
import {gather} from './gather.js'

// Anything thinner than a wrist needs no end caps and only five sides.
const slim=(w,d)=>Math.max(w,d)<.13
const up=new T.Vector3(0,1,0),way=new T.Vector3(),spin=new T.Quaternion(),turn=new T.Euler()
export function model(paint){
  return batch((put,beam)=>paint((form,col,x,y,z,w,h,d,...r)=>
    put(form.startsWith('cyl')&&slim(w,d)&&h>w*2.5?'rod'+form.slice(3):form,col,x,y,z,w,h,d,...r),
  (col,a,b,r)=>{
    if(!slim(r,r))return beam(col,a,b,r)
    way.set(b[0]-a[0],b[1]-a[1],b[2]-a[2])
    const long=way.length()
    turn.setFromQuaternion(spin.setFromUnitVectors(up,way.normalize()),'YXZ')
    put('rod',col,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,long,r,turn.x,turn.y,turn.z)
  }))
}

// Where a seated rider's hips go. `top` is the cushion, measured up from the
// origin of the boat, cabin or walk it belongs to, in that object's own units.
// `deep` is front to back and `wide` is the room for one person.
export const seats={
  duffy:{top:1.23,floor:.45,deep:.86,wide:1.7},
  launch:{top:1.3,floor:.5,deep:.7,wide:1.3},
  ferry:{top:1.34,floor:.5,deep:.8,wide:1.32},
  scull:{top:.5,floor:.3,deep:.7,wide:.8},
  // The big bay wheel, then the smaller ones.
  cabin:{top:-.86,floor:-1.5,deep:.7,wide:.8},
  bench:{top:.89,floor:.32,deep:.62,wide:.9}
}

// Grids of points sewn into one skin. Each row is [x,y,z,color]; a repeated
// row makes a crease, because normals are only shared inside a strip.
export function skin(strips){
  const at=[],dye=[],index=[],c=new T.Color()
  for(const {rows,flip} of strips){
    const n=rows[0].length,start=at.length/3
    for(const [j,row] of rows.entries())for(const [i,[x,y,z,color]] of row.entries()){
      at.push(x,y,z);c.set(color);dye.push(c.r,c.g,c.b)
      if(!i||!j)continue
      const d=start+j*n+i,b=d-n
      index.push(...flip?[b-1,b,d-1,b,d,d-1]:[b-1,d-1,b,b,d-1,d])
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(at,3))
  g.setAttribute('color',new T.Float32BufferAttribute(dye,3))
  g.setIndex(index);g.computeVertexNormals()
  return g
}
// A moulding: one cross-section [out,up] carried along a level path.
export function molding(path,section,color,flip=false){
  const strips=[]
  for(let k=0;k<section.length;k++){
    const pair=[section[k],section[(k+1)%section.length]]
    strips.push({flip,rows:path.map((p,i)=>{
      const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)]
      const dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz)||1
      return pair.map(([u,v])=>[p[0]-dz/l*u,p[1]+v,p[2]+dx/l*u,color])
    })})
  }
  return skin(strips)
}

// A 21 foot electric Duffy in boat units, about half a metre each.
const sides=[-1,1],tau=Math.PI*2
const gel='#efeadc',vinyl='#e9dfc8',timber='#8a4824',steel='#e6eaec',rope='#d9c7a0'
const canopies=['#1f4f70','#b8402f','#22807a','#d8992f']
const along=t=>-5.3+10.9*t
const half=t=>{
  const bow=Math.max(0,(t-.42)/.58),stern=Math.max(0,(.3-t)/.3)
  return 2.36*Math.max(0,1-bow**2.5)**.8*(1-.15*stern**2)
}
const sheer=t=>.76+.36*Math.max(0,(t-.35)/.65)**2+.05*(1-t)**2
const well=x=>Math.max(0,1-Math.abs((x+.5)/4.05)**6)**.34
const stations=[...new Set([...Array.from({length:25},(_,i)=>i/24),
  ...[-4.55,-4.54,-4.5,-4.42,-4.3,3.3,3.42,3.5,3.54,3.55].map(x=>(x+5.3)/10.9),.97,.99])].sort((a,b)=>a-b)

function hull(color){
  const bottom='#24394a'
  const rows=[[1,1,gel],[.8,.993,gel],[.61,.972,gel],[.61,.972,color],[.54,.955,color],[.54,.955,bottom],[.32,.86,bottom],[.13,.6,bottom],[0,0,bottom]]
  const point=(t,[f,w],s)=>[along(t)-(1-f)*1.5*t**7,-.8+(sheer(t)+.8)*f,s*half(t)*w*(1-t**4*(1-f)*.6)]
  const strips=[]
  for(const s of sides)for(const cut of [[0,3],[3,5],[5,9]])strips.push({flip:s>0,rows:stations.map(t=>
    rows.slice(...cut).map(r=>[...point(t,r,s),r[2]]))})
  // The transom, then side decks that curve in around the cockpit.
  strips.push({flip:false,rows:rows.map(r=>[-1,1].map(s=>[...point(0,r,s),r[2]]))})
  const inner=t=>Math.max(0,half(t)-.42)*well(along(t))
  for(const s of sides){
    strips.push({flip:s<0,rows:stations.map(t=>{
      const w=half(t),e=inner(t),y=sheer(t),crown=.05+.11*(1-e/Math.max(w,.01))
      return [0,.4,1].map(k=>[along(t),y+crown*(1-(1-k)**2),s*(w+(e-w)*k),gel])
    })})
    strips.push({flip:s<0,rows:stations.filter(t=>along(t)>-4.56&&along(t)<3.56).map(t=>
      [sheer(t)+.07,.4].map(y=>[along(t),y,s*inner(t),gel]))})
  }
  return skin(strips)
}
const edge=(s,from=0)=>stations.filter(t=>t>=from).map(t=>[along(t),sheer(t),s*half(t)])
const rubRail=()=>sides.map(s=>molding(edge(s),[[-.03,-.03],[.085,-.035],[.1,-.1],[.085,-.165],[-.03,-.17]].map(([u,v])=>[u*s,v]),timber,s>0))
const coaming=()=>sides.map(s=>molding(stations.filter(t=>along(t)>-4.56&&along(t)<3.56).map(t=>
  [along(t),sheer(t),s*Math.max(0,half(t)-.42)*well(along(t))]),[[-.045,-.1],[.045,-.1],[.045,.25],[-.045,.25]],timber))

// Tight canvas over bowed poles, with a scalloped skirt and a pale binding.
const roofHeight=(u,v)=>3.76+.33*(1-v*v)*(1-.3*u*u)
function canopy(color,from,to){
  const n=104,a=(to-from)/2,mid=(from+to)/2,wide=2.26,pow=(x,e)=>Math.sign(x)*Math.abs(x)**e
  const dark='#'+new T.Color(color).multiplyScalar(.86).getHexString()
  const ring=(r,drop,tint,scallop=0)=>Array.from({length:n+1},(_,i)=>{
    const q=i/n*tau,u=pow(Math.cos(q),.36),v=pow(Math.sin(q),.36)
    // Seams run across the cloth, one shade deeper.
    return [mid+a*u*r,roofHeight(u*Math.min(1,r),v*Math.min(1,r))-drop-scallop*Math.abs(Math.sin(i*tau/16)),wide*v*r,tint]
  })
  return skin([
    {flip:true,rows:[0,.3,.6,.8,.93,.985,1].map((r,i)=>ring(r,i===6?.035:0,color))},
    {flip:true,rows:[ring(1,.035,dark),ring(1.012,.2,color),ring(1.012,.25,color,.07)]},
    {flip:true,rows:[ring(1.014,.25,'#f0e8d4',.07),ring(1.014,.295,'#f0e8d4',.07)]}
  ])
}
// Pale stripes lie on the cloth and run down over the skirt.
function stripes(from,to){
  const a=(to-from)/2,mid=(from+to)/2,strips=[],n=11,cols=16
  for(let k=1;k<n;k+=2){
    const rows=[k,k+1].map(q=>{
      const u=(q/n*2-1)*.96,edge=(1-Math.abs(u)**5.56)**.18
      const row=Array.from({length:cols+1},(_,i)=>{
        const v=(i/cols*2-1)*edge
        return [mid+a*u,roofHeight(u,v)+.014,2.26*v,'#efe7d3']
      })
      const hang=s=>[mid+a*u,roofHeight(u,edge)-.24,s*(2.26*edge*1.012+.014),'#efe7d3']
      row[0][2]-=.012;row[cols][2]+=.012
      return [hang(-1),...row,hang(1)]
    })
    strips.push({flip:true,rows})
  }
  return skin(strips)
}
const cache=new Map()
function kept(key,make){
  if(!cache.has(key))cache.set(key,make())
  return cache.get(key)
}
let cloth
function shell(color,from,to){
  if(!cloth){cloth=daylight('canvas');cloth.vertexColors=true;cloth.side=T.DoubleSide}
  const pieces=[[kept('hull'+color,()=>hull(color)),surface('paint',true)],[kept('top'+color+to,()=>canopy(color,from,to)),cloth],
    ...color===canopies[1]?[[kept('stripes'+to,()=>stripes(from,to)),cloth]]:[],
    ...kept('rail',rubRail).map(g=>[g,surface('varnish',true)]),...kept('coaming',coaming).map(g=>[g,surface('varnish',true)])]
  return pieces.map(([g,m])=>{
    const mesh=new T.Mesh(g,m)
    mesh.castShadow=mesh.receiveShadow=true
    return mesh
  })
}
// A horn cleat with a line made fast around it.
export function cleat(p,x,y,z,angle=0,k=1){
  const c=Math.cos(angle),s=Math.sin(angle)
  for(const u of sides)p('cyl:chrome',steel,x+u*.06*k*c,y+.05*k,z-u*.06*k*s,.045*k,.12*k,.045*k)
  p('cyl:chrome',steel,x,y+.12*k,z,.05*k,.4*k,.05*k,0,angle,Math.PI/2)
}
export function duffy(color=0,cruise=false){
  const fabric=canopies[color],from=-4.5,to=cruise?1.75:3.55
  const boat=model((p,b)=>{
    // Laid teak sole, three lengths to follow the planking of the hull.
    for(const [x,w,d] of [[-1.45,6.1,3.62],[2.15,1.1,3.04],[3.1,.8,2.3]])p('box:teak','#a97c52',x,.42,0,w,.07,d)
    const top=seats.duffy.top
    for(const s of sides){
      p('box',gel,-.55,.7,s*1.42,5.7,.56,.74)
      p('box:teak','#a97c52',-.55,.55,s*1.035,5.7,.05,.05)
      for(let i=0;i<3;i++){
        const x=-2.42+i*1.88
        p('soft',vinyl,x,top-.13,s*1.36,1.86,.27,.9)
        p('soft',vinyl,x,top+.33,s*1.76,1.84,.72,.23,-s*.13)
        b(fabric,[x-.86,top-.015,s*.945],[x+.86,top-.015,s*.945],.04)
        b(fabric,[x-.86,top+.66,s*1.77],[x+.86,top+.66,s*1.77],.04)
        // Stitched channels in the backrest.
        for(const k of sides)p('box','#cfc3aa',x+k*.31,top+.33,s*1.635,.014,.56,.014,-s*.13)
      }
      // Bright poles stand in deck sockets and bend over to carry the canvas.
      for(const x of [from+.55,cruise?-1.35:-.4,to-.45]){
        const u=(x-(from+to)/2)/((to-from)/2),z=s*2.06
        p('cyl:chrome',steel,x,.88,z,.15,.12,.15)
        b('#dfe4e6',[x,.86,z],[x,roofHeight(u,.93)-.07,z],.062)
        for(let j=0;j<3;j++){
          const v=.93-j*.31
          b('#dfe4e6',[x,roofHeight(u,v)-.07,s*2.21*v],[x,roofHeight(u,v-.31)-.07,s*2.21*(v-.31)],.055)
        }
      }
      b('#dfe4e6',[from+.55,.98,s*2.06],[from+1.7,3.72,s*2.06],.045)
      for(const x of [-4.6,1.5])cleat(p,x,.86,s*(x<0?1.78:2.02))
      cleat(p,4.35,1.05,s*.62,s*.5)
      for(const x of [-3.1,.9]){
        p('cyl',"#f3f1ea",x,.32,s*2.5,.34,.78,.34)
        for(const y of [-.07,.71])p('ball','#1f4f70',x,y,s*2.5,.335,.26,.335)
        b(rope,[x,.8,s*2.48],[x+.04,1.02,s*2],.04)
      }
      // Navigation lights sit flush in the bow.
      p('box',s>0?'!#2fbf74':'!#e0443a',4.75,1.04,s*.98,.2,.09,.07,0,s*.6)
      p('cyl:chrome',steel,-5.315,.35,s*1.2,.12,.05,.12,0,0,Math.PI/2)
    }
    p('box',gel,-3.93,.7,0,.72,.56,2.1)
    p('soft',vinyl,-3.88,top-.13,0,.86,.27,2.05)
    p('soft',vinyl,-4.24,top+.31,0,.22,.68,2.0,0,0,.13)
    b(fabric,[-4.25,top+.64,-.94],[-4.25,top+.64,.94],.04)
    // Helm: a varnished dash with two dials, a throttle and a spoked wheel.
    p('box',gel,3.28,.86,0,.42,.9,2.2)
    p('box:varnish',timber,3.06,1.32,0,.07,.56,2.3,0,0,-.36)
    p('box:varnish',timber,3.34,1.56,0,.52,.06,2.34)
    for(const z of [.12,-.24]){
      p('cyl:chrome',steel,3.015,1.35,z,.27,.05,.27,0,0,Math.PI/2-.36)
      p('cyl','#16222b',3.0,1.355,z,.225,.055,.225,0,0,Math.PI/2-.36)
      p('box','!#f5efdc',2.97,1.37,z+.02,.012,.13,.014,.6,0,-.36)
    }
    b(steel,[3.0,1.4,1.12],[2.72,1.52,1.12],.07)
    p('ring:varnish',timber,2.7,1.53,1.12,.86,.86,1.6,0,Math.PI/2)
    for(let j=0;j<3;j++){
      const a=j*tau/3
      b(steel,[2.7,1.53,1.12],[2.7,1.53+.4*Math.cos(a),1.12+.4*Math.sin(a)],.04)
    }
    b(steel,[3.02,1.42,.62],[2.86,1.72,.62],.045);p('ball','#b8402f',2.86,1.74,.62,.12,.12,.12)
    // A drop-leaf table set for the harbor: lemonade, glasses, a bowl of oranges.
    p('cyl:chrome',steel,-1.2,.85,0,.14,.85,.14);p('cyl:chrome',steel,-1.2,.47,0,.6,.05,.6)
    p('box:varnish',timber,-1.2,1.31,0,2.3,.075,1.12)
    p('cyl','#d7e7df',-1.55,1.55,.14,.27,.42,.27);p('cyl','#e9c95a',-1.55,1.5,.14,.275,.3,.275)
    for(const [x,z] of [[-.62,-.3],[-1.98,-.26],[-.75,.32]]){
      p('cyl','#cfe2e0',x,1.45,z,.15,.22,.15);p('cyl','#e9c95a',x,1.43,z,.153,.13,.153)
    }
    p('cyl:wood','#b98f5c',-1.12,1.4,-.2,.5,.12,.5)
    for(let j=0;j<4;j++)p('ball','#e08a2c',-1.12+.13*Math.sin(j*1.9),1.5+(j===3?.1:0),-.2+.13*Math.cos(j*1.9),.19,.19,.19)
    // Life ring, ensign and bow light.
    p('ring','#d8552f',-4.66,1.62,.0,.98,.98,4.2,0,Math.PI/2)
    for(let j=0;j<4;j++){
      const a=j*tau/4+.78
      p('box','#f3efe4',-4.66,1.62+.47*Math.cos(a),.47*Math.sin(a),.225,.2,.15,-a)
    }
    b(timber,[-5.05,.85,1.2],[-5.5,2.55,1.2],.06)
    p('ball:brass','#d9a441',-5.51,2.6,1.2,.12,.12,.12)
    p('box:canvas','#b8402f',-5.95,2.2,1.2,.98,.58,.015,0,.12,.16)
    p('box:canvas','#f1ead8',-5.95,2.2,1.2,.99,.17,.02,0,.12,.16)
    p('cyl:chrome',steel,4.62,1.16,0,.13,.16,.13);p('ball','!#fff3d0',4.62,1.27,0,.13,.13,.13)
    p('box:varnish',timber,3.95,1.06,0,.9,.05,.8);p('cyl:chrome',steel,3.62,1.1,0,.07,.05,.07)
    if(cruise)p('shade','#fff',0,-.244,0,13.01,1,6.18)
  })
  gather(boat)
  boat.add(...shell(fabric,from,to))
  if(cruise&&typeof document!=='undefined'){
    for(const s of sides){
      const name=new T.Group()
      lettering(name,'Sundrop',0,0,0,1.75,.27,s<0,'#1f4356')
      name.position.set(-1.1,.33,s*2.34)
      boat.add(name)
    }
  }
  return boat
}
