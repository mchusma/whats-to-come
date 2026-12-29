import * as T from './vendor/three.js'

// Unit shapes for the street kit. Every one fits a 1 x 1 x 1 box around the
// origin, so the size of a piece is its scale and the textures fit themselves.
const {PI,sin,cos,sqrt,max,min,abs,pow}=Math
export function merge(list){
  const position=[],normal=[],index=[]
  for(const g of list){
    const from=position.length/3,p=g.attributes.position,n=g.attributes.normal
    for(let i=0;i<p.count;i++){
      position.push(p.getX(i),p.getY(i),p.getZ(i));normal.push(n.getX(i),n.getY(i),n.getZ(i))
    }
    for(let i=0;i<(g.index?g.index.count:p.count);i++)index.push(from+(g.index?g.index.getX(i):i))
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(position,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
  g.setIndex(index)
  return g
}
// Cloth and shells from a function of two numbers. A second side sits a hair
// behind the first, so any material can be used.
export function sheet(nu,nv,at,double=true){
  const g=new T.BufferGeometry(),position=[],index=[]
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)position.push(...at(i/nu,j/nv))
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){
    const a=i+j*(nu+1),b=a+nu+1
    index.push(a,a+1,b,b,a+1,b+1)
  }
  g.setAttribute('position',new T.Float32BufferAttribute(position,3))
  g.setIndex(index);g.computeVertexNormals()
  if(!double)return g
  const back=g.clone(),p=back.attributes.position,n=back.attributes.normal
  for(let i=0;i<p.count;i++){
    p.setXYZ(i,p.getX(i)-n.getX(i)*.002,p.getY(i)-n.getY(i)*.002,p.getZ(i)-n.getZ(i)*.002)
    n.setXYZ(i,-n.getX(i),-n.getY(i),-n.getZ(i))
  }
  back.setIndex(index.map((_,i)=>index[i-i%3+2-i%3]))
  return merge([g,back])
}
const lathe=(points,n=20)=>new T.LatheGeometry(points.map(p=>new T.Vector2(...p)),n)
const ring=(tube,around=32,across=7)=>new T.TorusGeometry(.5-tube,tube,across,around)

// Eight panels of canvas, tight along the ribs and hollow between them.
function canopy(n=8){
  return merge(Array.from({length:n},(_,k)=>sheet(4,4,(u,v)=>{
    const a=(k+u)/n*PI*2,q=cos(PI/n)/cos((u-.5)*PI*2/n),sag=sin(PI*u)*v
    const r=.5*v*q*(1-.03*sag)
    return [r*sin(a),.5-v+.09*sin(PI*v)-.1*sag*(1-.55*v),r*cos(a)]
  })))
}
function valance(n=8){
  return merge(Array.from({length:n},(_,k)=>sheet(6,1,(u,v)=>{
    const a=(k+u)/n*PI*2,r=.5*cos(PI/n)/cos((u-.5)*PI*2/n)*(1+.012*v)
    return [r*sin(a),.5-v*(.72+.28*abs(sin(PI*u*2))),r*cos(a)]
  })))
}
// A strip with a rounded end hanging down.
const tab=()=>sheet(8,1,(u,v)=>[u-.5,.5-v*(.4+.6*sqrt(max(0,1-(2*u-1)**2))),0])
function spokes(n=24){
  return merge(Array.from({length:n},(_,k)=>{
    const a=k/n*PI*2,g=new T.BoxGeometry(.007,.46,.07)
    g.translate(0,.25,(k%2-.5)*.6).rotateZ(a)
    return g
  }))
}
// Bow at +x, water line near y -.1.
const beamAt=u=>.5*pow(sin(PI*min(1,.24+.76*u)),.72)*(u>.985?.35:1)
const sheer=u=>.27+.23*u*u
const hull=()=>merge([
  sheet(18,12,(u,v)=>{
    const a=(v-.5)*PI,s=sin(a),top=sheer(u),deep=(.77-.52*pow(u,3))*(1-.32*pow(1-u,2))
    return [u-.5-.05*u*(1-cos(a)),top-deep*pow(cos(a),.72),beamAt(u)*Math.sign(s)*pow(abs(s),.7)]
  }),
  sheet(8,4,(u,v)=>{
    const a=(u-.5)*PI,s=sin(a),z=beamAt(0)*Math.sign(s)*pow(abs(s),.7),top=sheer(0)
    return [-.5,top-(1-v)*.77*.68*pow(cos(a),.72),z]
  })
])
const deck=()=>sheet(18,4,(u,v)=>[u-.5,sheer(u)-.03+.03*sin(PI*v),beamAt(u)*.985*(1-2*v)])
const rail=()=>merge([-1,1].map(s=>sheet(18,4,(u,v)=>{
  const a=v*PI*2
  return [u-.5,sheer(u)+.022*sin(a),s*(beamAt(u)+.014*cos(a))]
})))
// Luff on the y axis at x 0, foot along -x. Belly out to +z.
const sail=()=>sheet(8,12,(u,v)=>{
  const wide=(1-v)+.1*sin(PI*v)
  return [.5-u*wide,v-.5,.5*sin(PI*pow(u,.7))*pow(1-v,.6)*(.4+.6*sin(PI*min(1,v+.25)))]
})
// Nose up, tail down, deck to +z, a little rocker at both ends.
function board(square=false){
  return sheet(12,22,(u,v)=>{
    const a=-u*PI*2,y=v-.5
    const w=.5*pow(max(0,1-pow(abs(2*v-(square?.96:.9))/(square?1.04:1.1),square?3.4:2.5)),.62)
    const t=.36*pow(max(0,1-pow(abs(2*v-1),4)),.6)
    return [w*cos(a),y,t*sin(a)*.6+.5*pow(abs(2*v-1),3)-.2]
  },false)
}
const seeded=n=>{let s=n;return()=>(s=(s*16807)%2147483647)/2147483647}
function leaf(out,tall,wide,bend,turn,at=[0,0,0]){
  const g=sheet(2,tall<.05?1:2,(u,v)=>{
    const w=wide*(.12+sin(PI*min(1,.1+v*.9)))*(u-.5),q=v*v
    return [tall<.05?wide*(.35+.65*v)*(u-.5):w,tall*(v-bend*.45*q),out*v+bend*tall*.62*q+abs(u-.5)*wide*.25]
  },tall<.05)
  return g.rotateY(turn).translate(...at)
}
// Long arching blades, then a leafy mound, then a mass of small blossom.
function blades(n=30){
  const r=seeded(7)
  return merge(Array.from({length:n},(_,i)=>leaf(.1+.14*r(),.75+.35*r(),.035+.02*r(),.35+.55*r(),i*2.4,[(r()-.5)*.24,-.5,(r()-.5)*.24])))
}
function shrub(n=90){
  const r=seeded(11)
  return merge(Array.from({length:n},(_,i)=>{
    const y=(i+.5)/n,a=i*2.4,q=.36*sqrt(max(0,1-pow(y,2.4)))*(.75+.4*r())
    const g=leaf(.05,.24+.08*r(),.115,.5,0).rotateX(1.25*(1-y)+.3*r())
    return g.rotateY(a).translate(q*sin(a),y*.78-.5,q*cos(a))
  }))
}
function blossom(n=26){
  const r=seeded(23),list=[]
  for(let i=0;i<n;i++){
    const y=.25+.75*r(),a=i*2.4,q=.44*sqrt(max(0,1-pow(y-.1,3)))
    for(let k=0;k<5;k++){
      const g=leaf(.052,.026,.055,.1,k*1.257)
      list.push(g.rotateX(.95*(1-y)+.12).rotateY(a).translate(q*sin(a),y*.88-.45,q*cos(a)))
    }
  }
  return merge(list)
}
const kite=()=>sheet(10,4,(u,v)=>{
  const a=(u-.5)*2.5,w=1-.62*pow(abs(2*u-1),2.2)
  return [.527*sin(a),.55*cos(a)-.05,(v-.5)*w]
})

// Things that never hold still. All flags share one cloth, all fires one
// flame, so moving them costs the same however many there are.
const flagAt=t=>(u,v)=>[u-.5,(.5-v)-.05*u*u,(.17*sin(u*7.4-t*6.1+v*.9)+.07*sin(u*13.1-t*8.7))*pow(u,.7)]
const flameAt=t=>k=>(u,v)=>{
  const a=(u-.5)*PI,w=.23*pow(sin(PI*min(1,.16+v*.84)),1.1)*(1-.35*v),tall=.66+.3*sin(t*(5.3+k)+k*2.1)+(k?-.12:.06)
  const lean=.09*v*v*sin(t*(4.1+.7*k)+v*4.-k*2),c=cos(k*2.1),s=sin(k*2.1),x=w*sin(a)+lean
  return [x*c+.12*s,tall*v-.5,x*s+.12*c]
}
const jetAt=t=>k=>(u,v)=>{
  const a=k*PI/4,f=v,r=.03+.47*f,wide=.013+.016*f+.005*sin(f*24-t*15+k),y=4.*.62*f*(1-f)*1.45-.5*f*f
  const q=(u-.5)*PI*2
  return [r*sin(a)+wide*cos(q)*cos(a),y*.8-.32+wide*sin(q),r*cos(a)-wide*cos(q)*sin(a)]
}
const five=[0,1,2,3,4],eight=[0,1,2,3,4,5,6,7]
const live={
  flag:t=>sheet(16,5,flagAt(t)),
  flame:t=>merge(five.map(k=>sheet(4,7,flameAt(t)(k)))),
  jet:t=>merge(eight.map(k=>sheet(5,12,jetAt(t)(k),false)))
}
const makers={
  box:()=>new T.BoxGeometry(),
  cyl:()=>new T.CylinderGeometry(.5,.5,1,18),rod:()=>new T.CylinderGeometry(.5,.5,1,7),
  taper:()=>new T.CylinderGeometry(.33,.5,1,16),cone:()=>new T.CylinderGeometry(.02,.5,1,8),
  ball:()=>new T.SphereGeometry(.5,16,11),bead:()=>new T.SphereGeometry(.5,9,6),fruit:()=>new T.SphereGeometry(.5,8,5),
  dome:()=>lathe([[.5,-.5],[.49,-.2],[.44,.08],[.34,.32],[.19,.46],[0,.5]]),
  bowl:()=>sheet(24,6,(u,v)=>[(.08+.42*sin(v*PI/2))*sin(u*PI*2),.5-cos(v*PI/2),(.08+.42*sin(v*PI/2))*cos(u*PI*2)]),
  bell:()=>sheet(20,6,(u,v)=>{const r=.1+.4*pow(v,1.7);return [r*sin(u*PI*2),.5-v,r*cos(u*PI*2)]}),
  tyre:()=>ring(.032,28,5),hoop:()=>ring(.012,36,5),donut:()=>ring(.115,24,8),coil:()=>ring(.055,28,7),
  tub:()=>lathe([[0,.5],[0,-.5],[.36,-.5],[.42,-.42],[.5,.42],[.5,.5],[.45,.5],[.43,.36],[0,.36]].slice(2),28),
  spokes,canopy,valance,tab,hull,deck,rail,sail,board,paddle:()=>board(true),blades,shrub,blossom,kite,
  patch:()=>new T.PlaneGeometry(1,1).rotateX(-PI/2),
  flag:()=>live.flag(0),flame:()=>live.flame(0),jet:()=>live.jet(0)
}
const made=new Map()
export function form(name){
  if(!made.has(name)){
    if(!makers[name])throw Error('street kit has no shape called '+name)
    const g=makers[name]()
    // White, for the materials that also read a color per corner.
    g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count*3).fill(1),3))
    made.set(name,g)
  }
  return made.get(name)
}
// Only shapes in use are moved, thirty times a second.
const moved={}
export function stir(names,t){
  for(const name of names){
    if(!live[name]||abs(t-(moved[name]??-1))<.033)continue
    moved[name]=t
    const g=form(name),next=live[name](t)
    for(const key of ['position','normal']){
      g.attributes[key].array.set(next.attributes[key].array);g.attributes[key].needsUpdate=true
    }
  }
}
