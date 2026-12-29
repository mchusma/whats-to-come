// Shapes for the vehicles and the fun kit. Pieces are named by what they are
// made of, and everything of one material ends up as a single mesh.
import * as T from './vendor/three.js'
import {clay} from '../../../shared/clay.js'
import {daylight} from './daylight.js'
import {chosen,paints,self} from './wardrobe.js'

export const TAU=Math.PI*2
export const mix=(a,b,t)=>a+(b-a)*t,clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),ease=(dt,k)=>1-Math.exp(-dt*k)
const kept=new Map()
// Colors are baked into the corners, so every red and blue car shares these.
export function dyed(kind){
  if(kept.has(kind))return kept.get(kind)
  let m
  if(kind==='glow')m=new T.MeshBasicMaterial({vertexColors:true})
  else if(kind==='clay')m=new T.MeshStandardMaterial({vertexColors:true,roughness:.86,side:T.DoubleSide})
  else{
    // Car glass is a dark mirror: it shows the sky and hides an empty inside.
    m=daylight(kind==='glass'?'chrome':kind)
    m.vertexColors=true
    if(kind==='canvas')m.side=T.DoubleSide
    const base=m.onBeforeCompile
    m.onBeforeCompile=s=>{base(s);if(s.uniforms.street)s.uniforms.street={value:0}}
  }
  m.userData.shared=true;m.name='kit '+kind
  kept.set(kind,m)
  return m
}

// Normals that run smoothly round a curve and break at an edge.
export function crease(g,angle=.62){
  if(g.index)g=g.toNonIndexed()
  const p=g.attributes.position,n=new Float32Array(p.count*3),faces=[],at=new Map(),least=Math.cos(angle)
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
  const key=i=>Math.round(p.getX(i)*2e3)+','+Math.round(p.getY(i)*2e3)+','+Math.round(p.getZ(i)*2e3)
  for(let i=0;i<p.count;i+=3){
    a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1).sub(a);c.fromBufferAttribute(p,i+2).sub(a)
    const f=b.clone().cross(c),unit=f.clone().normalize()
    for(let k=0;k<3;k++){const q=key(i+k);faces.push([f,unit,q]);at.has(q)?at.get(q).push(f,unit):at.set(q,[f,unit])}
  }
  faces.forEach(([,unit,q],i)=>{
    const near=at.get(q)
    a.set(0,0,0)
    for(let k=0;k<near.length;k+=2)if(near[k+1].dot(unit)>least)a.add(near[k])
    a.normalize().toArray(n,i*3)
  })
  g.setAttribute('normal',new T.BufferAttribute(n,3))
  return g
}
// An outline from [z, y, corner radius] points. ['arch', z, y, r] cuts a wheel arch.
function outline(points){
  const s=new T.Shape(),n=points.length
  points.forEach((q,i)=>{
    if(q[0]==='arch'){s.absarc(q[1],q[2],q[3],Math.PI,0,true);return}
    const r=q[2]??0,near=k=>{const o=points[(k+n)%n];return o[0]==='arch'?[o[1]+(k<i?o[3]:-o[3]),o[2]]:o}
    const step=o=>{const x=o[0]-q[0],y=o[1]-q[1],l=Math.hypot(x,y)||1,k=Math.min(r,l*.48)/l;return [q[0]+x*k,q[1]+y*k]}
    if(!r){i?s.lineTo(q[0],q[1]):s.moveTo(q[0],q[1]);return}
    const a=step(near(i-1)),b=step(near(i+1))
    i?s.lineTo(...a):s.moveTo(...a)
    s.quadraticCurveTo(q[0],q[1],...b)
  })
  s.closePath()
  return s
}

const spot=new T.Matrix4(),turned=new T.Matrix3(),whole=new T.Vector3(),q=new T.Quaternion(),e=new T.Euler(),one=new T.Vector3(1,1,1),v=new T.Vector3()
class Pile{
  constructor(fine){this.fine=fine;this.sets=new Map();this.base=null}
  // Everything drawn inside fn is moved and turned together.
  at(x,y,z,turn,fn){
    const was=this.base,m=new T.Matrix4().makeRotationY(turn).setPosition(x,y,z)
    this.base=was?was.clone().multiply(m):m
    fn();this.base=was
  }
  add(g,kind,color,at=[0,0,0],rot=[0,0,0],size){
    if(!this.fine){
      // From far away only the big pieces are left, all in plain paint.
      g.boundingBox??g.computeBoundingBox()
      g.boundingBox.getSize(v)
      if(size)v.multiply(whole.fromArray(size))
      if(v.length()<(this.least??.7))return this
      kind='paint'
    }
    spot.compose(v.fromArray(at),q.setFromEuler(e.set(rot[0],rot[1],rot[2],'YXZ')),size?whole.fromArray(size):one)
    if(this.base)spot.premultiply(this.base)
    turned.getNormalMatrix(spot)
    if(!this.sets.has(kind))this.sets.set(kind,{at:[],up:[],tint:[],index:[]})
    const s=this.sets.get(kind),from=s.at.length/3,{position:p,normal:n}=g.attributes,c=new T.Color(color)
    for(let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i).applyMatrix4(spot);s.at.push(v.x,v.y,v.z)
      v.fromBufferAttribute(n,i).applyMatrix3(turned).normalize();s.up.push(v.x,v.y,v.z)
      s.tint.push(c.r,c.g,c.b)
    }
    const count=g.index?.count??p.count,flip=spot.determinant()<0
    for(let i=0;i<count;i+=3)for(const k of flip?[0,2,1]:[0,1,2])s.index.push(from+(g.index?g.index.getX(i+k):i+k))
    return this
  }
  box(kind,color,at,size,rot){return this.add(cube,kind,color,at,rot,size)}
  // A box with its edges rounded off, as pressed metal and moulded plastic have.
  soft(kind,color,at,[w,h,d],r=.06,rot){
    if(!this.fine)return this.box(kind,color,at,[w,h,d],rot)
    r=Math.min(r,w*.49,h*.49,d*.49)
    return this.add(softBox(w,h,d,r),kind,color,at,rot)
  }
  // Standing up unless turned. top is the upper radius.
  rod(kind,color,at,r,h,rot,top=r,sides=this.fine?r>.4?26:r>.1?14:8:6){return this.add(new T.CylinderGeometry(top,r,h,sides),kind,color,at,rot)}
  // From one point to another.
  bar(kind,color,a,b,r=.03,sides=r>.04?8:5){
    const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],l=Math.hypot(x,y,z)
    if(!l)return this
    return this.rod(kind,color,[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],r,l,[Math.acos(clamp(y/l,-1,1)),Math.atan2(x,z),0],r,this.fine?sides:4)
  }
  ball(kind,color,at,r,size,rot){return this.add(new T.SphereGeometry(r,...this.fine?r>.9?[26,16]:r>.2?[14,9]:r>.1?[9,6]:[7,4]:[8,5]),kind,color,at,rot,size)}
  hoop(kind,color,at,r,thick,rot){return this.add(new T.TorusGeometry(r,thick,...this.fine?[thick>.05?8:5,r>1?44:r>.3?22:14]:[3,12]),kind,color,at,rot)}
  tube(kind,color,points,r=.03,closed=false,steps=points.length*4){
    const c=new T.CatmullRomCurve3(points.map(p=>p.isVector3?p:new T.Vector3(...p)),closed,'centripetal')
    return this.add(new T.TubeGeometry(c,this.fine?steps:Math.max(3,Math.ceil(steps/5)),r,this.fine?r>.05?7:5:3,closed),kind,color)
  }
  // A profile of [radius, height] points spun round.
  lathe(kind,color,points,at,rot,size,sides=28){return this.add(new T.LatheGeometry(points.map(p=>new T.Vector2(...p)),this.fine?sides:8),kind,color,at,rot,size)}
  // A side view cut out and given a width. bend(v) shapes it afterwards.
  side(kind,color,points,width,{soft=.05,x=0,bend}={}){
    soft=this.fine?soft:0
    let g=new T.ExtrudeGeometry(outline(points),{depth:width-soft*2,curveSegments:this.fine?7:2,bevelEnabled:soft>0,bevelSize:soft,bevelThickness:soft,bevelOffset:-soft,bevelSegments:soft>.06?2:1})
    g.translate(0,0,-width/2+soft);g.rotateY(-Math.PI/2)
    if(bend){const p=g.attributes.position;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);bend(v);p.setXYZ(i,v.x,v.y,v.z)}}
    return this.add(crease(g),kind,color,[x,0,0])
  }
  // Rings along z joined into a skin. Each ring is [z, ...] and cut(...) gives its [x, y] points.
  loft(kind,color,rings,cut,{at,rot,open=false,angle=.8}={}){
    const all=rings.map(([z,...rest])=>cut(...rest).map(([x,y])=>[x,y,z])),n=all[0].length,flat=[]
    const tri=(a,b,c)=>flat.push(...a,...b,...c)
    for(let j=0;j+1<all.length;j++)for(let i=0;i<n;i++){
      if(open&&i===n-1)continue
      const a=all[j][i],b=all[j][(i+1)%n],c=all[j+1][i],d=all[j+1][(i+1)%n]
      tri(a,b,d);tri(a,d,c)
    }
    if(!open)for(let i=1;i+1<n;i++){tri(all[0][0],all[0][i+1],all[0][i]);const l=all.at(-1);tri(l[0],l[i],l[i+1])}
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(flat,3))
    return this.add(crease(g,angle),kind,color,at,rot)
  }
  geometries(){
    return [...this.sets].map(([kind,s])=>{
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(s.at,3));g.setAttribute('normal',new T.Float32BufferAttribute(s.up,3))
      g.setAttribute('color',new T.Float32BufferAttribute(s.tint,3));g.setIndex(s.index)
      return [kind,g]
    })
  }
}
const cube=new T.BoxGeometry(1,1,1),softs=new Map()
function softBox(w,h,d,r){
  const key=[w,h,d,r].map(n=>n.toFixed(3)).join()
  if(!softs.has(key)){
    const g=new T.ExtrudeGeometry(new T.Shape([[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>new T.Vector2(x*(w/2-r),y*(h/2-r)))),
      {depth:d-r*2,bevelEnabled:true,bevelSize:r,bevelThickness:r,bevelSegments:r>.09?2:1,curveSegments:r>.09?2:1}).translate(0,0,-d/2+r)
    // Swing the bevel round the corners too.
    softs.set(key,crease(g,1))
  }
  return softs.get(key)
}
// An oval ring for loft(): half width, half height, middle height and how square it is.
export const oval=(w,h,y=0,square=2,n=20)=>Array.from({length:n},(_,i)=>{
  const a=i/n*TAU,c=Math.cos(a),s=Math.sin(a),k=2/square
  return [Math.sign(c)*Math.abs(c)**k*w,y+Math.sign(s)*Math.abs(s)**k*h]
})

export function pile(draw,fine=true,least){const p=new Pile(fine);p.least=least;draw(p);return p}
// draw(p) becomes a Group with one mesh per material.
export function build(draw){
  const g=new T.Group()
  for(const [kind,geometry] of pile(draw).geometries())g.add(new T.Mesh(geometry,dyed(kind)))
  return g
}
// The same drawing with only its big pieces, as one mesh.
export function plain(draw,least=.7){
  const g=new T.Group()
  for(const [kind,geometry] of pile(draw,false,least).geometries())g.add(new T.Mesh(geometry,dyed(kind)))
  return g
}
// Something that moves: detailed close by, plain from 45 metres on.
export function moving(near,draw,least,from=45){
  const lod=new T.LOD()
  lod.addLevel(near,0);lod.addLevel(plain(draw,least),from,.06)
  return lod
}

// Wheels, all in one draw. Each is [x, y, z] with its axle along x.
export function wheels(places,r,width,{color='#c9ced1',steers=[],knobbly=false,thin=false,sides=20}={}){
  const draw=p=>{
    const w=width/2,flat=[0,0,Math.PI/2]
    if(thin){
      p.hoop('paint','#1d1e20',[0,0,0],r-width/2,width/2,[0,Math.PI/2,0]).hoop('paint','#c4c9cc',[0,0,0],r-width*1.25,width*.28,[0,Math.PI/2,0])
      for(let i=0;i<14;i++){const a=i/14*TAU,s=i%2?.03:-.03;p.bar('paint','#c4c9cc',[s,0,0],[0,Math.cos(a)*(r-width),Math.sin(a)*(r-width)],.005,4)}
      p.rod('paint','#9aa1a5',[0,0,0],.03,.11,flat)
      return
    }
    p.lathe('paint','#1b1c1e',[[r*.62,-w],[r*.86,-w*1.02],[r*.97,-w*.8],[r,-w*.45],[r,w*.45],[r*.97,w*.8],[r*.86,w*1.02],[r*.62,w]],[0,0,0],flat,undefined,sides)
    if(knobbly)for(let i=0;i<18;i++)for(const s of [-1,1]){
      const a=(i+(s>0?.5:0))/18*TAU
      p.box('paint','#1b1c1e',[s*w*.5,Math.cos(a)*r,Math.sin(a)*r],[w*.95,r*.13,r*.13],[a,0,0])
    }
    p.rod('paint','#33363a',[0,0,0],r*.63,width*.9,flat)
    for(const s of [-1,1]){
      p.lathe('paint',color,[[r*.52,s*w*.8],[r*.55,s*w*.98],[r*.63,s*w*1.02],[r*.66,s*w*.9]],[0,0,0],[0,0,-Math.PI/2],undefined,18)
      for(let i=0;i<5;i++){const a=i/5*TAU;p.box('paint',color,[s*w*.93,Math.cos(a)*r*.33,Math.sin(a)*r*.33],[width*.09,r*.55,r*.17],[a,0,0])}
      p.rod('paint',color,[s*w*.96,0,0],r*.15,width*.14,flat)
    }
  }
  const m=new T.InstancedMesh(pile(draw).geometries()[0][1],dyed('paint'),places.length),o=new T.Object3D()
  o.rotation.order='YXZ'
  let rolled=0
  m.roll=(distance=0,steer=0)=>{
    rolled+=distance/r
    places.forEach((p,i)=>{o.position.set(...p);o.rotation.set(rolled,steers.includes(i)?steer:0,0);o.updateMatrix();m.setMatrixAt(i,o.matrix)})
    m.instanceMatrix.needsUpdate=true
  }
  m.roll()
  m.computeBoundingSphere()
  return m
}

// Clay creatures who came along for the ride, all in one mesh.
// Each is { at: [x, y, z], turn, size, pose, shape, color, hat }. at is the seat.
const looks=[
  {shape:'bear',color:'sky'},{shape:'bunny',color:'pink',hat:'bow'},{shape:'frog',color:'green'},{shape:'cat',color:'mustard'},{shape:'imp',color:'violet'},
  {shape:'plain',color:'coral',hat:'bobble'},{shape:'bear',color:'teal',hat:'party'},{shape:'egg',color:'cobalt',extra:'spots'},{shape:'bunny',color:'cream',extra:'stripes'},{shape:'pear',color:'sage',hat:'sprout'},
  {shape:'cat',color:'plum'},{shape:'block',color:'tomato',extra:'belly'}
]
// You, as near as this simpler clay gets to what you picked. See look.js.
const near={mouse:'bear',hippo:'bear',pup:'plain',fuzzy:'plain',coil:'plain',graduation:'graduate',dino:'dinosaur',flowers:'sprout',sailor:'beret',sunhat:'party'}
export function me(){
  if(!chosen)return {shape:'cat',color:'orange'}
  const {shape,color,pattern,hat,holding}=chosen,extra={fuzzy:'fuzz',coil:'coil'}[shape]??(['belly','spots','stripes'].includes(pattern)?pattern:'')
  return {shape:near[shape]??shape,color:paints[color],second:'#'+self().second.getHexString(),extra,hat:['star','mushroom','cactus','coil'].includes(shape)?'':near[hat]??hat,holding:holding==='ring'?holding:''}
}
const baked=new Map()
function bake(options,pose){
  const key=JSON.stringify([options,pose])
  if(baked.has(key))return baked.get(key)
  const c=clay.creature({seed:3,simple:true,...options}),[a,b,l,r]=c.limbs
  if(pose!=='stand'){a.rotation.x=b.rotation.x=pose==='pedal'?-.8:-1.4;a.rotation.z=-.12;b.rotation.z=.12}
  // Hands on the wheel, or up in the air.
  if(pose==='cheer'){l.rotation.x=r.rotation.x=0;l.rotation.z=2.5;r.rotation.z=-2.5}
  else if(pose!=='stand'){l.rotation.x=r.rotation.x=-1.15;l.rotation.z=.1;r.rotation.z=-.1}
  c.updateMatrixWorld(true)
  const at=[],up=[],tint=[],index=[]
  c.traverse(m=>{
    if(!m.isMesh||m.material.transparent)return
    const {position:p,normal:n,color}=m.geometry.attributes,from=at.length/3,k=m.material.color
    turned.getNormalMatrix(m.matrixWorld)
    for(let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);at.push(v.x,v.y,v.z)
      v.fromBufferAttribute(n,i).applyMatrix3(turned).normalize();up.push(v.x,v.y,v.z)
      tint.push(...color?[color.getX(i)*k.r,color.getY(i)*k.g,color.getZ(i)*k.b]:[k.r,k.g,k.b])
    }
    const count=m.geometry.index?.count??p.count
    for(let i=0;i<count;i++)index.push(from+(m.geometry.index?m.geometry.index.getX(i):i))
  })
  const out={at,up,tint,index}
  baked.set(key,out)
  return out
}
export function riders(list){
  const at=[],up=[],tint=[],index=[]
  list.forEach(({at:[x,y,z],turn=0,size=.62,pose='sit',look,...own},i)=>{
    const b=bake(Object.keys(own).length?own:looks[(look??i)%looks.length],pose),from=at.length/3,c=Math.cos(turn),s=Math.sin(turn)
    // A seated creature's legs stick out, so it is let down by their length.
    const drop=pose==='stand'?0:-.2*size
    for(let j=0;j<b.at.length;j+=3){
      const [px,py,pz]=[b.at[j],b.at[j+1],b.at[j+2]],[nx,ny,nz]=[b.up[j],b.up[j+1],b.up[j+2]]
      at.push(x+(px*c+pz*s)*size,y+drop+py*size,z+(pz*c-px*s)*size);up.push(nx*c+nz*s,ny,nz*c-nx*s)
    }
    for(const n of b.tint)tint.push(n)
    for(const n of b.index)index.push(from+n)
  })
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setAttribute('normal',new T.Float32BufferAttribute(up,3))
  g.setAttribute('color',new T.Float32BufferAttribute(tint,3));g.setIndex(index)
  return new T.Mesh(g,dyed('clay'))
}

// A smooth line through [x, y, z] points, with a frame at any distance along it.
export function line(points,closed=true){
  const c=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(p[0],p.length>2?p[1]:0,p[2]??p[1])),closed,'centripetal')
  c.arcLengthDivisions=600
  const long=c.getLength()
  const at=(d,out=new T.Vector3())=>c.getPointAt(closed?((d/long)%1+1)%1:clamp(d/long,0,1),out)
  const along=(d,out=new T.Vector3())=>c.getTangentAt(closed?((d/long)%1+1)%1:clamp(d/long,0,1),out)
  // Sets a thing on the line, nose first, leaning by roll.
  const a=new T.Vector3(),x=new T.Vector3(),y=new T.Vector3(),z=new T.Vector3(),m=new T.Matrix4()
  const seat=(o,d,roll=0,up=0)=>{
    at(d,a);along(d,z);x.set(z.z,0,-z.x).normalize();y.crossVectors(z,x)
    if(roll){const c=Math.cos(roll),s=Math.sin(roll);const lx=x.clone();x.multiplyScalar(c).addScaledVector(y,s);y.multiplyScalar(c).addScaledVector(lx,-s)}
    o.position.copy(a).addScaledVector(y,up)
    o.quaternion.setFromRotationMatrix(m.makeBasis(x,y,z))
  }
  return {long,at,along,seat,curve:c,closed}
}
