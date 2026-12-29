// The Bloom: a garden tower shaped like a flower. Five timber ribs twist round
// eleven planted floors and open into petals of solar cells. The petals close
// after dark, when the rooms behind the glass light up.
import {T,sculpt,colors,blooms,mix,smooth,tau,chance,around,copies,grow as plantAt,vine as vineAt,fern as fernAt} from './kit.js'
import {drops} from './glass.js'
import {bloom} from './ground.js'
import {sunlight} from '../web/daylight.js'

const [X,Z]=bloom,floors=11,step=2.65,twist=.115
export const roof=1+floors*step
// The planting is shared by the whole city, so it works in city metres.
const grow=(kind,x,y,z,...r)=>plantAt(kind,x+X,y,z+Z,...r),vine=(x,y,z,...r)=>vineAt(x+X,y,z+Z,...r),fern=(x,y,z,...r)=>fernAt(x+X,y,z+Z,...r)
const profile=y=>{
  const t=y/roof
  return 3.7+4.4*(1-smooth(0,.62,t))+1.5*smooth(.8,1,t)
}
// Terraces have five lobes that turn a little with each floor.
const lobe=(a,y)=>1+.15*Math.cos(5*(a-y*twist))
const plan=y=>(a,out=0)=>{const r=profile(y)*lobe(a,y)+out;return [Math.sin(a)*r,Math.cos(a)*r]}
const rim=(a,y,out=0)=>{const [x,z]=plan(y)(a,out);return [x,y,z]}
const radial=(_,p)=>[p.x,0,p.z]

// Water off the edge of a terrace: points down the middle, wide across.
function fall(s,points,wide){
  const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),long=curve.getLength(),p=new T.Vector3()
  const across=new T.Vector3(points[0][2],0,-points[0][0]).normalize()
  s.on('falls')
  for(const layer of [0,1])s.sheet(28,8,(u,v)=>{
    curve.getPoint(u,p);const k=(v-.5)*wide*(1-.2*layer),n=layer*.35+.3*Math.cos((v-.5)*3)+.12*Math.sin(v*9+u*4+layer*2)
    return [p.x+across.x*k-across.z*n,p.y,p.z+across.z*k+across.x*n]
  },'#fff',0,(u,v)=>[v*wide+layer*7,u*long,v,1])
}
// Solar glass, seen from both sides, in a slim silver frame.
function petal(long,wide,blue){
  const s=sculpt(),at=(u,e,lift=0)=>{
    const w=wide/2*Math.sin(Math.PI*(.09+.91*u**.85))**.62,a=e*w
    return [a,long*(u-.04*u*u)-Math.abs(e)**3*.1,long*(.16*Math.sin(u*2.6)-.05*u*u)-.1*a*a+lift]
  }
  const run=(e,lift,n=14)=>Array.from({length:n+1},(_,i)=>at(i/n,e,lift))
  s.on('glass').sheet(16,12,(u,v)=>at(u,(v-.5)*1.96),blue,0,(u,v)=>[(v-.5)*wide,u*long,1,-1])
  s.on('paint')
  for(const e of [-1,1])s.rail(run(e,0),.11,.18,colors.white,{out:()=>[0,0,1]})
  s.rail(run(0,0),.13,.4,colors.white,{out:()=>[0,0,1],grow:t=>1.2-.8*t})
  for(const e of [-.5,.5])s.rail(run(e,0),.05,.16,colors.white,{out:()=>[0,0,1]})
  for(const u of [.2,.38,.56,.74])s.rail(Array.from({length:9},(_,i)=>at(u,i/4-1)),.045,.15,colors.white,{out:()=>[0,0,1]})
  s.on('led').rail(run(0,.24),.06,.04,'#ffb765',{out:()=>[0,0,1]})
  for(const e of [-.97,.97])s.rail(run(e,-.13),.06,.03,'#ffcf8a',{out:()=>[0,0,1]})
  return s.mesh()
}

export function theBloom({scene,every}){
  const root=new T.Group();root.position.set(X,0,Z);scene.add(root)
  const s=sculpt(),white='#efe9db'
  // Stone foot, standing in the pool.
  s.on('concrete').turned([[9.5,0],[9.3,.5],[8.6,.55],[8.5,1]],'#bdb5a6',{n:60,shape:a=>lobe(a,0)})
  // Glass all the way up, a metre and a half behind the edge of each floor.
  s.curtain((a,t)=>plan(mix(1,roof,t))(a,-1.55),1,roof,floors,44,{n:90,rows:22,seed:.3,tint:'#d5d2c8'})
  for(let i=0;i<=floors;i++){
    const y=1+i*step,P=plan(y),last=i===floors
    s.on('concrete').slab(P,y+.1,.3,2.2,white,{n:80,cap:last})
    // Timber soffit, a planted trough at the edge and a light under it.
    s.on('wood').sheet(1,80,(u,v)=>{const [x,z]=P(v*tau,mix(-.3,-1.9,u));return [x,y-.215,z]},'#b98a5a')
    s.on('concrete').rail(Array.from({length:80},(_,j)=>{const [x,z]=P(j/80*tau,-.08);return [x,y+.28,z]}),.14,.46,white,{closed:true})
    s.on('led').rail(Array.from({length:70},(_,j)=>{const [x,z]=P(j/70*tau,-.42);return [x,y-.23,z]}),.09,.04,'#ffd08a',{closed:true,faces:[2]})
    s.on('soil').slab((a,o)=>P(a,o-.16),y+.4,.05,.62,'#5a4330',{n:60})
    if(last)s.on('grass').sheet(3,48,(u,v)=>{const [x,z]=P(v*tau,-.9);return [x*u,y+.16,z*u]},'#6f9a45')
    else s.on('steel').rail(Array.from({length:80},(_,j)=>{const [x,z]=P(j/80*tau,-.86);return [x,y+1.15,z]}),.05,.05,colors.steel,{closed:true})
    around(a=>P(a,-.45),i<4?30:22,(x,z,f,a,j)=>{
      const pick=chance(i*41+j)
      if(!i&&Math.cos(a)>.93)return
      if(pick<.42)grow('bush',x,y+.4,z,.55+.45*chance(i+j*3))
      else if(pick<.56)grow('heather',x,y+.4,z,.9,blooms[(i+j)%5])
      else fern(x,y+.38,z,1.3+.5*pick,.8+.6*chance(j+i))
    },i*.3)
    if(i)around(a=>P(a,.04),i<4?34:26,(x,z,f,a,j)=>{
      const v=chance(i*17+j*3),deep=Math.cos(5*(a-y*twist))
      if(v<.42+.3*deep)vine(x,y+.46,z,1.4+.4*v,(.6+1.5*chance(j*7+i)**2)*(1+.4*deep),f)
    },i*.7)
    if(i<floors)for(let j=0;j<10;j++){
      const a=(j+.5)*tau/10+y*twist,[x,z]=P(a,-1.1),[u,v]=plan(y+step)(a,-1.1)
      s.on('paint').rope([[x,y,z],[u,y+step-.2,v]],.085,colors.white,{n:7,steps:1})
    }
  }
  // Five glued timber ribs climb the hollows between the lobes and carry the petals.
  for(let k=0;k<5;k++){
    const points=[]
    for(let j=0;j<=60;j++){
      const y=j/60*(roof+1),a=(k+.5)*tau/5+y*twist,t=j/60
      points.push(rim(a,y,.42-.2*t+(t>.86?(t-.86)*4:0)+(t<.09?(.09-t)*17:0)))
    }
    s.on('wood').rail(points,.42,.95,'#ad7543',{out:radial,grow:t=>mix(1.15,.62,t)})
    s.on('led').rail(points.map(([x,y,z])=>{const l=Math.hypot(x,z),o=mix(.56,.31,y/roof);return [x+x/l*o,y,z+z/l*o]}),.07,.04,'#ffc27a',{out:radial})
    for(let i=1;i<=floors;i++){const y=1+i*step,a=(k+.5)*tau/5+y*twist;s.on('steel').rail([rim(a,y,.35),rim(a,y,-1)],.3,.2,colors.steel)}
  }
  // The front door: a tall timber frame round lit glass, over the causeway.
  // It stands just clear of the stone foot.
  const front=10.95
  for(const k of [-1,1])s.on('wood').rail([[k*2.1,.1,front],[k*2.1,4.5,front]],.32,1.5,'#a06a3c',{out:()=>[0,0,1]})
  s.rail([[-2.4,4.6,front],[2.4,4.6,front]],1.7,.3,'#a06a3c')
  s.on('glass').sheet(1,1,(u,v)=>[mix(-2,2,v),mix(.16,4.45,u),front-.2],'#8d6a45',.9,(u,v)=>[v*4,u*1.4,1,3.05])
  s.on('paving').slab((a,o)=>[Math.max(-2.7,Math.min(2.7,Math.sin(a)*5)),Math.max(5,Math.min(front+1.2,Math.cos(a)*20))],.165,.12,0,'#c9b999',{n:80,cap:true})
  // Glass lift, on the right shoulder of the door.
  const L=[8.2,7.9],turn=Math.atan2(...L),lc=Math.cos(turn),ls=Math.sin(turn),post=(u,v)=>[L[0]+u*lc+v*ls,L[1]+v*lc-u*ls]
  const corners=[[-1.35,-1.35],[1.35,-1.35],[1.35,1.35],[-1.35,1.35]].map(c=>post(...c))
  for(const [x,z] of corners)s.on('paint').rail([[x,0,z],[x,roof+2,z]],.16,.16,colors.white,{out:()=>[ls,0,lc]})
  for(let i=0;i<=13;i++){const y=.35+i*(roof+1.6)/13;s.on('paint').rail(corners.map(([x,z])=>[x,y,z]),.1,.12,colors.white,{closed:true})}
  for(let k=0;k<4;k++){const [a,b]=corners[k],[c,d]=corners[(k+1)%4];s.on('clear').sheet(8,1,(u,v)=>[mix(a,c,v),mix(.3,roof+1.9,u),mix(b,d,v)],'#fff')}
  for(let i=1;i<=floors;i+=2){const y=1+i*step,[x,z]=plan(y)(turn,-.6),[u,v]=post(0,-1.4);s.on('steel').rail([[x,y,z],[u,y,v]],1.1,.14,colors.steel)}
  s.on('led');for(const [x,z] of corners.slice(2))s.rail([[x,.3,z],[x,roof+2,z]],.05,.2,'#fff0cc',{out:()=>[ls,0,lc]})
  // The lantern at the heart of the flower, and stamens round it.
  s.on('led').turned([[1.5,roof+.5],[2.1,roof+1.5],[2.2,roof+2.6],[1.7,roof+3.8],[.9,roof+4.6],[0,roof+4.8]],'#ffb35a',{n:28,soft:true})
  s.on('paint')
  for(let i=0;i<14;i++){const a=i*tau/14,r=[1.55,2.18,2.28,1.75,.92,.1],h=[.5,1.5,2.6,3.8,4.65,4.9];s.rail(r.map((q,j)=>[Math.sin(a+j*.16)*q,roof+h[j],Math.cos(a+j*.16)*q]),.07,.12,colors.white,{out:radial})}
  for(let i=0;i<22;i++){
    const a=i*2.4,r=2.5+.6*chance(i),h=roof+2.6+1.8*chance(i+4),tip=[Math.sin(a)*(r+1.1),h,Math.cos(a)*(r+1.1)]
    s.on('brass').rope([[Math.sin(a)*r,roof+.2,Math.cos(a)*r],[Math.sin(a)*(r+.3),mix(roof,h,.6),Math.cos(a)*(r+.3)],tip],.035,colors.brass,{n:5,steps:5})
    s.on('led').ball(...tip,.26,.34,.26,'#ffd27a',0,5)
  }
  fall(s,[[4.9,14,4.6],[6.1,14.3,5.8],[7,12.6,6.6],[7.5,9,7.1],[7.7,.1,7.5]].map(([x,y,z])=>[-x,y,z]),2.2)
  fall(s,[[1.4,22.2,5],[1.7,22.5,6.2],[1.9,20.8,7.1],[2,14,7.7],[2.1,.1,8.1]].map(([x,y,z])=>[-x-1.4,y,z-.3]),1.5)
  fall(s,[[9.2,6.4,1.4],[10.2,6.6,1.6],[10.8,5,1.7],[11,.1,1.7]],1.9)
  const body=s.mesh();root.add(body)

  const ring=(shape,count,at,radius,open,shut,offset)=>{
    const set=copies(shape,count,root),o=new T.Object3D()
    o.rotation.order='YXZ'
    // Petals on the sunny side lie flatter and the others stand up, so the flower follows the sun.
    const lean=.24
    return amount=>{
      for(let i=0;i<count;i++){
        const a=(i+offset)*tau/count
        o.position.set(Math.sin(a)*radius,at,Math.cos(a)*radius)
        o.rotation.set(mix(shut,open,amount)+.05*Math.sin(i*2.4)+amount*lean*(Math.sin(a)*sunlight.x+Math.cos(a)*sunlight.z),a,0)
        o.updateMatrix();set.put(i,o.matrix)
      }
      set.done()
    }
  }
  const outer=ring(petal(12.5,6.4,'#103573'),9,roof+.5,3.3,1.12,.3,0)
  const inner=ring(petal(9.4,4.8,'#174588'),7,roof+.9,2.3,.62,.1,.5)

  // Spray where the water lands.
  const spray=[]
  for(let i=0;i<46;i++){const [x,z]=[[-7.7,7.6],[-3.5,7.8],[11,1.7]][i%3];spray.push([x+(chance(i)-.5)*3,.2+chance(i+5)*.7,z+(chance(i+9)-.5)*2.4])}
  root.add(drops(spray,{size:2.6,opacity:.13,rise:1.8}))

  // The lift car waits at the bottom, or goes about its day.
  const c=sculpt()
  c.on('steel').turned([[1.02,0],[1.02,.22],[0,.22]],colors.steel,{n:20}).turned([[0,2.5],[1.02,2.5],[1.02,2.75],[0,2.8]],colors.steel,{n:20})
  c.on('clear').turned([[.98,.22],[.98,2.5]],'#fff',{n:20});c.on('led').turned([[0,2.46],[.8,2.46]],'#ffe2a8',{n:16})
  c.on('wood').turned([[.96,.23],[0,.24]],'#b07a48',{n:16})
  const car=c.mesh();car.position.set(L[0],.4,L[1]);root.add(car)
  let amount=-1,sunny=9
  const lift={y:null}
  every((dt,t)=>{
    const want=1-smooth(.12,.85,lift.dark?.()??0)+.018*Math.sin(t*.5)
    const side=sunlight.x+sunlight.z*3
    if(Math.abs(want-amount)>.004||Math.abs(side-sunny)>.01){sunny=side;amount=amount<0?want:mix(amount,want,Math.min(1,dt*.8));outer(amount);inner(amount)}
    car.position.y=lift.y??.4+(roof-1.5)*smooth(.1,.45,(t*.03)%1)*(1-smooth(.6,.95,(t*.03)%1))
  })
  return {root,lift,car}
}
