// Turns a character recipe into a few merged clay pieces: legs, arms, body,
// eyes, one loose piece (a tail or a cape) and one for its trick. Near ones are
// close to 6,000 points in at most eight pieces, far ones one piece of about 600.
// Recipes draw in cm with the feet on 0 and the face toward +z.
import * as T from './vendor/three.js'
import {clay} from '../../../shared/clay.js'
import {bench,drawProp} from './creature-props.js'

const {PI,min,max,hypot,sin,cos}=Math
const clamp=(v,a,b)=>min(b,max(a,v))

// How far a point is from a body's lumps, the way clay.melt() sees it. Hats
// and coats feel for the surface with it, near and far alike.
const measure=(lumps,soft)=>(x,y,z)=>{
  let d=9
  for(const [kind,a,b,c,w,h,e,r,s=r] of lumps){
    let n
    if(kind==='ball'){
      const q=hypot((x-a)/w,(y-b)/h,(z-c)/e),g=hypot((x-a)/(w*w),(y-b)/(h*h),(z-c)/(e*e))
      n=q<.01?-min(w,h,e):q*(q-1)/g
    }else if(kind==='pill'){
      const u=w-a,v=h-b,t=e-c,k=clamp(((x-a)*u+(y-b)*v+(z-c)*t)/(u*u+v*v+t*t),0,1)
      n=hypot(x-a-u*k,y-b-v*k,z-c-t*k)-(r+(s-r)*k)
    }else{
      const u=Math.abs(x-a)-w+r,v=Math.abs(y-b)-h+r,t=Math.abs(z-c)-e+r
      n=hypot(max(u,0),max(v,0),max(t,0))+min(0,max(u,v,t))-r
    }
    const m=max(0,soft-Math.abs(d-n))/soft
    d=min(d,n)-m*m*soft/4
  }
  return d
}
function probe(lumps,soft){
  const at=measure(lumps,soft)
  const feel=(x,y,z,dx,dy,dz)=>{let t=0;for(let i=0;i<70&&t<3;i++){const d=at(x+dx*t,y+dy*t,z+dz*t);if(d<.003)break;t+=max(.005,d*.7)}return t}
  return {
    front:(x,y)=>100*(1.6-feel(x/100,y/100,1.6,0,0,-1)),
    back:(x,y)=>100*(feel(x/100,y/100,-1.6,0,0,1)-1.6),
    wide:y=>100*(1.5-feel(1.5,y/100,0,-1,0,0)),
    top:(x=0,z=0)=>100*(2.8-feel(x/100,2.8,z/100,0,-1,0)),
    // From the upright line through 0, z0, outward at an angle. 0 is the front.
    // Below the body it keeps the width of the lowest part, for a long skirt.
    out:(a,y,z0=0)=>{
      for(let h=y;h<90;h+=3){const t=feel(sin(a)*1.5,h/100,cos(a)*1.5+z0/100,-sin(a),0,-cos(a));if(t<1.5)return 100*(1.5-t)}
      return 0
    }
  }
}

// Everything pressed into one geometry with its colors baked in.
function press(){
  const position=[],normal=[],color=[],index=[],v=new T.Vector3(),n=new T.Matrix3(),c=new T.Color()
  function add(g,matrix,tint,paint){
    const p=g.attributes.position,q=g.attributes.normal,own=g.attributes.dye??g.attributes.color,first=position.length/3
    n.getNormalMatrix(matrix)
    for(let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i)
      if(paint)c.set(paint(v.x,v.y,v.z));else if(own)c.fromBufferAttribute(own,i);else c.set(tint)
      v.applyMatrix4(matrix);position.push(v.x,v.y,v.z)
      v.fromBufferAttribute(q,i).applyMatrix3(n).normalize();normal.push(v.x,v.y,v.z)
      color.push(c.r,c.g,c.b)
    }
    if(g.index)for(const i of g.index.array)index.push(first+i)
    else for(let i=0;i<p.count;i++)index.push(first+i)
  }
  return {
    add,get count(){return position.length/3},
    done(){
      if(!index.length)return null
      const g=new T.BufferGeometry()
      for(const [name,data] of [['position',position],['normal',normal],['color',color]])g.setAttribute(name,new T.Float32BufferAttribute(data,3))
      g.setIndex(index);g.computeBoundingSphere()
      return g
    }
  }
}

const cm=new T.Matrix4().makeScale(.01,.01,.01),still=new T.Matrix4()
const shift=(x,y,z)=>new T.Matrix4().makeTranslation(x,y,z)
const swing=(reach=0,lift=0)=>new T.Matrix4().makeRotationFromEuler(new T.Euler(reach,0,lift))
const fresh=(color,lumps,soft,most)=>clay.melt(color,lumps,soft,.034,most).geometry
const drop=(o,keep)=>o.traverse(m=>{if(!m.isMesh)return;if(m.geometry!==keep)m.geometry.dispose();m.material.dispose()})

// Helpers a recipe draws with, on top of the bench (ball, pot, roll, hoop, pad, set).
function kit(b,feel,at){
  const level=b.level
  // A strip of clothing that follows the body from one height to another. from
  // and to are angles, 0 is the front. flare opens the bottom, and below the
  // height skirt it hangs straight down and no longer follows the legs.
  function shell(color,low,high,out=2.5,{from=-PI,to=PI,flare=0,n,m,z=0,skirt=0}={}){
    const span=(to-from)/(2*PI)
    n??=max(3,Math.round([9,14,30][level]*span));m??=level===2?5:level?2:1
    const cache=new Map(),reach=(a,y)=>{const id=a.toFixed(3)+y.toFixed(2);if(!cache.has(id))cache.set(id,feel.out(a,y,z));return cache.get(id)}
    b.grid(n,m+2,(u,v)=>{
      const j=Math.round(v*(m+2)),rim=j===0||j===m+2,f=clamp((j-1)/m,0,1),y=low+(high-low)*f,a=from+(to-from)*u
      const bulge=rim?-3:out*(.72+.28*sin(PI*f)),r=reach(a,max(y,skirt))+bulge+flare*(1-f)**1.6
      return [sin(a)*r,y,z+cos(a)*r]
    },typeof color==='function'?(u,v)=>color(u,v):color)
  }
  // A prop from creature-props.js, moved, scaled and turned.
  const prop=(name,x,y,z,scale=1,rx=0,ry=0,rz=0)=>b.set(x,y,z,rx,ry,rz,()=>drawProp(name,b),scale)
  // A cream eye with a pupil, for beasts.
  function eye(x,y,z,size){
    b.ball('#fdfaf3',x,y,z,size,size,size,{n:level===2?14:6,m:level===2?9:3})
    b.ball('#141015',x*.98,y,z+size*.84,size*.56,size*.56,size*.24,{n:level===2?12:5,m:level===2?5:2})
    if(level===2)b.ball('#ffffff',x*.98+size*.2,y+size*.22,z+size*1.03,size*.14,size*.14,size*.08,{n:6,m:3})
  }
  function smile(y,w,color='#5a1a17',open=true){
    if(open){
      b.ball(color,0,y-w*.35,feel.front(0,y-w*.35),w,w*.55,1.6,{n:level===2?14:6,m:level===2?6:2})
      if(level===2)b.ball('#f0604f',0,y-w*.62,feel.front(0,y-w*.62)+1,w*.55,w*.24,1.3,{n:10,m:4})
    }else b.roll(color,[-1,-.5,0,.5,1].map(x=>[x*w,y-w*.4+x*x*w*.5,feel.front(x*w,y-w*.4+x*x*w*.5)+.4,1.4]),{m:level===2?8:3,n:level===2?6:3})
  }
  return {...b,...feel,...at,level,shell,prop,eye,smile,near:fn=>level===2&&fn(),far:fn=>!level&&fn()}
}

// Clay arms and legs for the beasts, in metres from the shoulder or hip.
const paw=s=>[['pill',-s*.08,.02,0,s*.06,-.2,.02,.125,.1],['pill',s*.06,-.2,.02,s*.07,-.38,.05,.1,.085]]

export function sculpt(recipe,color,near){
  const steps=sculpting(recipe,color,near)
  for(;;){const {done,value}=steps.next();if(done)return value}
}
// The same, stopping for breath between pieces so a game can go on meanwhile.
export function* sculpting(recipe,color,near){
  const level=near?2:0,parts=[]
  const one=press(),into=(kind,pivot,fill)=>{
    if(!near){fill(one,shift(...pivot));return}
    const p=press();fill(p,still);const geometry=p.done()
    if(geometry)parts.push({kind,geometry,pivot})
  }
  const draw=(fn,k)=>{const b=bench(level);fn(kit(b,feel,k));return b.finish()}
  const at={color}
  let lumps,soft,waist,body,limbs,eyes=null,made=null,feel
  if(recipe.clay){
    // A creature from shared/clay.js, taken apart so its costume can join in.
    made=clay.creature({seed:1,hat:'',holding:'',extra:'',wave:false,mouth:'open',eyes:2,...recipe.clay,color,simple:!near})
    yield
    const shape=clay.shapes[made.kind]
    lumps=[...shape.lumps,...shape.cap??[]];soft=shape.soft??.12;waist=shape.legs||.24
    at.eyeY=shape.look[0]*100;at.gap=shape.look[1]*100;at.eyeSize=shape.look[2]*100;at.armY=shape.arms*100
  }else{
    lumps=recipe.beast.lumps;soft=recipe.beast.soft??.12;waist=recipe.beast.waist??.24
    at.eyeY=recipe.beast.eyes?.[0]*100
  }
  feel=probe(lumps,soft)
  const drawings={}
  for(const kind of ['body','held','heldL','loose','trick','glass'])if(recipe[kind]&&(near||kind==='body'||kind==='held'||kind==='heldL'||kind==='loose')){drawings[kind]=draw(recipe[kind],at);yield}
  let spent=0
  for(const [kind,g] of Object.entries(drawings))if(kind!=='trick')spent+=g.attributes.position.count

  // The arm holds its thing upright in the pose the recipe rests in.
  const rest=[recipe.pose??[0,.42],recipe.poseL??[0,-.42]]
  const grip=(i,s)=>shift(s*.07,-.41,.07).multiply(swing(...rest[i]).invert()).multiply(cm)
  const armFill=(i,s,base)=>(p,home)=>{
    const m=near?home:home.clone().multiply(swing(...rest[i]))
    base?.(p,m)
    const g=drawings[i?'heldL':'held']
    if(g)p.add(g,m.clone().multiply(grip(i,s)))
  }
  if(made){
    const [left,right,armR,armL]=made.limbs
    made.position.set(0,0,0);made.scale.setScalar(1);made.move(0)
    for(const o of [made.head,...made.limbs]){o.rotation.set(0,0,0);o.scale.setScalar(1)}
    made.head.position.set(0,waist,0)
    for(const eye of made.eyes)eye.scale.setScalar(1)
    made.updateMatrixWorld(true)
    const skip=new Set([armR,armL,...made.eyes]),all=[]
    const gather=(o,list)=>{if(o.isMesh&&!o.material.transparent)list.push(o);for(const c of o.children)if(!skip.has(c))gather(c,list)}
    const fill=(root,home0,paint)=>(p,home)=>{
      const list=[],inv=home0.clone().invert()
      skip.delete(root);gather(root,list)
      for(const m of list){
        const matrix=home.clone().multiply(inv).multiply(m.matrixWorld)
        if(m.isInstancedMesh){
          const each=new T.Matrix4()
          for(let i=0;i<m.count;i++){m.getMatrixAt(i,each);p.add(m.geometry,matrix.clone().multiply(each),m.material.color)}
        }else p.add(m.geometry,matrix,m.material.color,m===root?paint:null)
      }
    }
    const split=(tones,edge)=>tones&&((x,y)=>y>edge?tones[0]:tones[1])
    ;[left,right].forEach((leg,i)=>into('leg',leg.position.toArray(),fill(leg,leg.matrixWorld,split(recipe.legs,-.06))))
    const arms=[armR,armL].map((arm,i)=>[arm,[arm.position.x,arm.position.y+waist,arm.position.z],i])
    for(const [arm,pivot,i] of arms)into('arm',pivot,armFill(i,i?-1:1,fill(arm,arm.matrixWorld,split(recipe.arms,-.27))))
    yield
    skip.add(armR).add(armL)
    // The body gives up points for the costume, so a rich outfit stays light.
    if(near){
      const list=[];gather(made.head,list)
      const big=list.reduce((a,m)=>m.geometry.attributes.position.count>a.geometry.attributes.position.count?m:a)
      const others=[...list,...made.limbs,...made.eyes.flatMap(e=>{const l=[];e.traverse(m=>m.isMesh&&l.push(m));return l})].reduce((n,m)=>n+(m.isMesh&&m!==big?m.geometry.attributes.position.count*(m.isInstancedMesh?m.count:1):0),0)
      const room=max(1100,5900-others-spent)
      if(!shape0(recipe)&&big.geometry.attributes.position.count>room){const was=big.geometry;big.geometry=fresh(color,lumps,soft,room);was.dispose();yield}
    }
    body=fill(made.head,shift(0,waist,0))
    if(near&&made.eyes.length){
      const y=made.eyes.reduce((n,e)=>n+e.getWorldPosition(new T.Vector3()).y,0)/made.eyes.length
      eyes=[[0,y-waist,0],(p,home)=>{for(const e of made.eyes)fill(e,shift(0,y,0))(p,home)}]
    }
  }else{
    const beast=recipe.beast,legs=beast.legs??[]
    const limbCount=legs.length*(near?230:26)+(beast.arms===null?0:near?460:60)
    for(const [x,y,z,l=legs[0][3],w=.1,tone] of legs)into('leg',[x,y,z],(p,home)=>{
      const g=fresh(color,[['pill',0,.03,0,0,-y+.1,0,w*1.12,w],['ball',0,-y+.07,.035,w*1.18,.075,w*1.5]],.07,near?230:26)
      p.add(g,home,color,(a,b)=>b<-y+.13&&tone?tone:color)
    })
    if(beast.arms!==null)for(const [i,s] of [[0,1],[1,-1]]){
      const [x,y,z]=beast.shoulder??[.36,.7,0]
      into('arm',[s*x,y,z],armFill(i,s,(p,m)=>{
        if(typeof beast.arms==='function'){const b=bench(level);beast.arms(kit(b,feel,at),s);p.add(b.finish(),m.clone().multiply(cm))}
        else p.add(fresh(color,paw(s),.06,near?230:30),m,color)
      }))
    }
    yield
    body=(p,home)=>p.add(fresh(color,lumps,soft,max(near?1500:150,(near?5700:560)-limbCount-spent)),home.clone().multiply(shift(0,-waist,0)),color,beast.paint?(x,y,z)=>beast.paint(x,y,z)??color:null)
    if(beast.eyes){
      const [y,gap,size,sink=.2,higher=0]=beast.eyes.map((v,i)=>i<3?v*100:v)
      const pair=draw(k=>{for(const s of [-1,1])k.eye(s*gap/2,0,feel.front(s*gap/2,y)+size*sink,size)},at)
      eyes=[[0,y/100-waist,0],(p,home)=>p.add(pair,home.clone().multiply(cm))]
    }
  }
  const home=[0,waist,0],hang=shift(0,-waist,0).multiply(cm)
  into('body',home,(p,m)=>{body(p,m);if(drawings.body)p.add(drawings.body,m.clone().multiply(hang))})
  yield
  if(eyes)into('eyes',[eyes[0][0],eyes[0][1]+waist,eyes[0][2]],eyes[1])
  if(drawings.loose){const pin=(recipe.pin??[0,60,0]).map(v=>v/100);into('loose',pin,(p,m)=>p.add(drawings.loose,m.clone().multiply(cm)))}
  if(near)for(const kind of ['trick','glass'])if(drawings[kind])into(kind,kind==='glass'?home:[0,0,0],(p,m)=>p.add(drawings[kind],m.clone().multiply(kind==='glass'?hang:cm)))
  for(const g of Object.values(drawings))g.dispose()
  if(made)drop(made)
  if(!near)parts.push({kind:'far',geometry:one.done(),pivot:[0,0,0]})
  return {parts,waist,rest,height:feel.top()/100}
}
// Rolled snakes and mushrooms are not one plain body, so they stay as made.
const shape0=recipe=>recipe.clay.extra==='coil'||recipe.clay.shape==='mushroom'
