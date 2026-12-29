// The waterfront: a planted promenade, timber steps to sit on, tidal pools, and a
// pier of floating gardens with a solar boat that sails out among the turbines.
import {T,sculpt,colors,blooms,mix,smooth,tau,chance,frame,grow,vine,fern,copies} from './kit.js'
import {drops} from './glass.js'
import {lamp,bench} from './street.js'
import {trips} from './play.js'

const ends=62
// Rock pools on the wet sand: x, metres back from the waterline, size.
const pools=[[25,5.4,2.5],[30.6,3.4,1.9],[35.2,6.2,2.9],[41,4,2]]
// The gardens that float beside the pier: x, z, size.
const rafts=[[-6.4,65,3.4],[6.6,67.5,3],[-6,73,2.8]]
const deck=.14

export function waterfront(s,p,b,{scene,every,solid,use,say,give,beads,coast}){
  const [q,l]=frame(p,b,0,0)
  // ---- Promenade: stone, a timber strip on the sea side, and one long bed behind ----
  s.on('paving').sheet(1,40,(u,v)=>{const x=mix(-ends,ends,v);return [x,.07,mix(39.4,45,u)]},'#d2c3a4')
  s.on('teak').sheet(1,40,(u,v)=>[mix(-ends,ends,v),.085,mix(43.2,44.9,u)],'#b98d62')
  s.on('concrete').rail([[-ends,.06,45.1],[ends,.06,45.1]],.3,.2,colors.pale)
  s.on('led').rail([[-ends,.17,45.02],[ends,.17,45.02]],.07,.03,'#ffd9a0')
  const gaps=[0,-28,38.6],open=x=>gaps.some(g=>Math.abs(x-g)<3.6)||Math.abs(x+36)<4||Math.abs(x+57)<3.5
  for(let i=0;i<20;i++){
    const x=-58+i*6.1
    if(open(x))continue
    q('box:concrete',colors.pale,x,.3,39.2,4.6,.6,1.3);q('box:soil','#5a4330',x,.605,39.2,4.4,.02,1.1)
    for(let k=0;k<5;k++){const u=x-1.9+k*.95,c=chance(i*7+k);if(c<.35)grow('bush',u,.58,39.2,.7+.4*c);else if(c<.6)grow('heather',u,.58,39.2,1.1,blooms[(i+k)%5]);else fern(u,.58,39.2,1.5,1.3)}
    if(i%2)grow('palm',x,.5,39.2,.62+.2*chance(i))
    else if(Math.abs(x)>8)bench(x,40.7,0)
  }
  for(let x=-54;x<=54;x+=12)if(Math.abs(x)>4)lamp(x,44.6,Math.PI)
  // ---- Stepped timber beach: two banks of seats that look at the sea ----
  for(const k of [-1,1]){
    const at=(u,v)=>{const a=mix(.14,.62,u)*k,r=33-v;return [Math.sin(a)*r*.95,45.9+4.6-v*.98+(1-Math.cos(a))*-9]}
    for(let j=0;j<3;j++){
      const y=1.2-j*.4,back=1.55*(2-j)+.1
      const line=(o,h)=>Array.from({length:11},(_,i)=>{const [x,z]=at(i/10,back+o);return [x,h,z]})
      s.on('teak').rail(line(.78,y-.05),1.6,.1,['#dcb98a','#d2ab7a','#e2c296'][j]).rail(line(.05,y-.24),.07,.36,'#c49a68')
      s.on('led').rail(line(-.0,y-.13),.05,.03,'#ffcf8a')
      if(j<2)for(let i=0;i<4;i++){const [x,z]=at(.14+i*.24+.08*j,back+.8);if(chance(i+j*5+k)>.35)q('soft:canvas',[colors.coral,colors.teal,colors.sun,colors.cream][(i+j)%4],x,y+.09,z,.62,.17,.6)}
    }
    for(const u of [0,1]){const line=[0,1,2,3].map(i=>at(u,i*1.55+.1));s.on('concrete').rail(line.map(([x,z],i)=>[x,.42+.05*i,z]),.3,.9,colors.pale)}
    for(let i=0;i<4;i++){const [x,z]=at((i+.5)/4,2.45);solid(x,z,4.3,4.4)}
  }
  // Sails of thin solar cloth give shade on the sand, with loungers under them.
  for(const [i,[x,z]] of [[-22,51.5],[-33,52.5],[-45,50.5],[19,50],[50,49.5]].entries()){
    const c=[[-2.6,3.1,-2],[2.6,2.5,-1.7],[2.3,3.2,2.1],[-2.4,2.4,1.8]],color=[colors.coral,colors.sun,colors.teal,colors.cream,colors.rose][i]
    s.place(x,0,z,i*.5)
    for(const [u,h,v] of c)s.on('wood').rope([[u*1.08,0,v*1.08],[u,h+.15,v]],.06,'#a97b50',{n:6,steps:1})
    s.on('canvas').sheet(6,6,(u,v)=>{const e=(a,d)=>mix(mix(c[0][a],c[1][a],v),mix(c[3][a],c[2][a],v),d),sag=4*u*(1-u)+4*v*(1-v);return [e(0,u)*(1-.1*sag*Math.abs(v-.5)),e(1,u)-.16*sag*.5,e(2,u)*(1-.08*sag*Math.abs(u-.5))]},(u,v)=>Math.floor(v*6)%2?color:'#efe6d2')
    for(const k of [-1,1]){
      s.on('wood').rail([[k*.95,.28,-.9],[k*.95,.3,.6]],.7,.08,'#b98a5a').rail([[k*.95,.3,-.85],[k*.95,.78,-1.45]],.7,.08,'#b98a5a')
      s.on('canvas').rail([[k*.95,.36,.6],[k*.95,.36,-.82],[k*.95,.86,-1.44]],.62,.08,k>0?color:'#efe6d2')
      for(const v of [-.7,.5])s.on('wood').rail([[k*.95,0,v],[k*.95,.28,v]],.6,.06,'#8d5c35',{out:()=>[0,0,1]})
    }
    s.place();for(const [u,,v] of c)solid(x+u*Math.cos(i*.5)+v*Math.sin(i*.5),z+v*Math.cos(i*.5)-u*Math.sin(i*.5),.4,.4)
  }
  // ---- Tidal pools: rocks, clear water, starfish and little lights ----
  for(const [i,[x,back,r]] of pools.entries()){
    const z=coast(x)-back,edge=a=>r*(1+.16*Math.sin(a*3+i)+.09*Math.sin(a*5+i*2))
    s.place(x,0,z)
    s.on('water').sheet(5,24,(u,v)=>{const a=v*tau;return [Math.sin(a)*edge(a)*u,.1,Math.cos(a)*edge(a)*u*.8]},'#fff')
    for(let k=0;k<17;k++){
      const a=k/17*tau,e=edge(a)+.12,w=.6+.55*chance(k+i*9)
      q('soft:rock',['#8d8577','#a39a88','#79746a'][k%3],x+Math.sin(a)*e,.1+.06*chance(k),z+Math.cos(a)*e*.82,w*1.25,.42+.3*chance(k*3+i),w,0,a)
      if(k%4===i%4)grow('tuft',x+Math.sin(a)*(e+.3),.1,z+Math.cos(a)*(e+.3)*.82,.8,'#6f9440')
    }
    for(let k=0;k<4;k++){
      const a=k*2.1+i,d=r*.55,c=[colors.coral,'#e88a4a','#b85c8f',colors.sun][(k+i)%4]
      s.place(x+Math.sin(a)*d,.13,z+Math.cos(a)*d*.75,k)
      s.on('stucco');for(let m=0;m<5;m++){const g=m*tau/5;s.rope([[0,.02,0],[Math.sin(g)*.17,.03,Math.cos(g)*.17],[Math.sin(g)*.32,0,Math.cos(g)*.32]],t=>.075-.05*t,c,{n:5,steps:3})}
      beads.push([x+Math.cos(a)*d*.8,.12,z+Math.sin(a)*d*.6,.14,k%2?'#7fe6d2':'#8fb8ff'])
    }
    s.place();solid(x,z,r*1.7,r*1.3)
    const spot=new T.Object3D();spot.position.set(x,0,z);scene.add(spot);let seen=0
    use(spot,'Look in the tide pool',()=>{
      const found=['Four starfish, all holding hands. Sort of.','A crab waves the big claw. You wave back.','Tiny shrimp, clear as glass. They blink at night.','An anemone closes, thinks about it, and opens again.']
      say(found[(i+seen++)%4]);if(seen===1&&i===2)give?.({name:'Sea glass',icon:'💎'})
    },r+1.8)
  }
  // ---- The pier, and gardens that float beside it ----
  const start=coast(0)-7,tip=78.4
  s.on('teak').sheet(24,2,(u,v)=>{const z=mix(start,tip,u);return [mix(-2,2,v),deck*smooth(0,.05,u)+.03,z]},(u,v)=>'#bb8f64')
  for(const k of [-1,1]){
    const line=[0,.06,.12,.2,.5,1].map(u=>[k*2.02,deck*smooth(0,.05,u)-.04,mix(start,tip,u)])
    s.on('wood').rail(line,.18,.3,'#8d5c35');s.on('led').rail(line.map(([x,y,z])=>[x,y+.17,z]),.07,.03,'#ffd9a0')
    for(let z=start+4;z<tip;z+=4.2){
      s.on('wood').rope([[k*2.15,-3,z],[k*2.15,1.35,z]],.13,'#8d6a48',{n:7,steps:1});beads.push([k*2.15,1.45,z,.26,'#ffd28a'])
      if((z|0)%3)l('#c9b48c',[k*2.15,1.2,z],[k*2.15,1.2,Math.min(tip,z+4.2)],.03)
    }
  }
  s.place(0,0,tip+3.2).on('teak').turned([[4.2,deck-.3],[4.2,deck],[0,deck+.01]],'#bb8f64',{n:24})
  for(const [i,[x,z,r]] of rafts.entries()){
    // Six-sided pontoons: timber edge, soil, trees and flowers.
    const hex=(a,o=0)=>{const f=((a%(tau/6))+tau/6)%(tau/6)-tau/12,e=(r+o)/Math.cos(f)*.92;return [Math.sin(a)*e,Math.cos(a)*e]}
    s.place(x,0,z,i*.4).on('wood').slab(hex,.55,1.1,.5,'#a8713f',{n:24});s.on('soil').sheet(1,24,(u,v)=>{const [a,c]=hex(v*tau,-.4);return [a*u,.5,c*u]},'#5a4330')
    s.on('led').rail(Array.from({length:24},(_,k)=>{const [a,c]=hex(k/24*tau,.03);return [a,.2,c]}),.05,.05,'#7fe6d2',{closed:true})
    s.place();grow(['olive','blossom','palm'][i],x,.45,z,[.85,.6,.75][i])
    for(let k=0;k<15;k++){const a=k*2.4,d=(r-.7)*Math.sqrt((k+.6)/15),X=x+Math.sin(a)*d,Z=z+Math.cos(a)*d;if(k%4===1)grow('heather',X,.5,Z,1.1,blooms[(k+i)%5]);else if(k%4===2)grow('flower',X,.5,Z,1.7,blooms[(k+i+2)%5]);else fern(X,.5,Z,1.5,1.1)}
    for(let k=0;k<8;k++){const a=k*tau/8+.2,[X,Z]=hex(a);vine(x+X,.62,z+Z,1.2,.6,a)}
    // A plank across to the pier.
    const side=Math.sign(x);s.on('wood').rail([[side*2,deck,z],[x-side*(r-.4),.5,z]],1.2,.08,'#b98a5a')
    solid(x,z,r*1.8,r*1.7)
  }
  // The rail stops a step from falling in, and has a gap at the boat.
  for(const k of [-1,1])solid(k*2.6,(start+3+tip)/2+1,.5,tip-start-6)
  const flies=[];for(const [x,z,r] of rafts)for(let k=0;k<8;k++)flies.push([x+Math.sin(k*2.4)*r*.7,.9+chance(k)*1.4,z+Math.cos(k*2.4)*r*.7])
  scene.add(drops(flies,{size:.34,color:'#ffe48a',opacity:.95,rise:1.2,additive:true,nightOnly:true}))
}

// Two slim hulls, a timber deck, and a pair of wings made of solar cells.
function solarBoat(){
  const s=sculpt()
  for(const k of [-1,1])s.on('paint').sheet(16,8,(u,v)=>{const e=(u-.5)*2,w=(1-Math.abs(e)**3)**.6,a=(v-.5)*Math.PI*1.1;return [k*1.15+Math.sin(a)*.34*w,.42+.16*e*e-Math.cos(a)*.5*w,e*3.3]},'#eceae3')
  s.on('teak').sheet(1,1,(u,v)=>[mix(-1.35,1.35,v),.5,mix(-2.2,1.9,u)],'#b98d62')
  s.on('steel').rail([[-1.35,.95,-2.2],[-1.35,.95,1.7],[1.35,.95,1.7],[1.35,.95,-2.2]],.05,.05,colors.steel)
  s.on('wood').rail([[-1,.8,-1.7],[1,.8,-1.7]],.6,.1,'#8d5c35').rail([[-1,.8,-.2],[1,.8,-.2]],.5,.1,'#8d5c35')
  s.on('paint').rope([[0,.5,.5],[0,5.6,.2]],t=>.09-.04*t,colors.white,{n:8,steps:3})
  // The sails are cells on a thin sheet, set like the wings of a bird.
  for(const k of [-1,1]){
    s.on('glass').sheet(12,8,(u,v)=>{const h=mix(1.3,5.5,u),w=2.5*(1-u)**.7*(.9+.1*u);return [k*(.12+w*v*.55),h,.3-w*v-.25*Math.sin(v*Math.PI)]},'#17458f',0,(u,v)=>[v*2.5,u*4.2,1,-1])
    s.on('paint').rail(Array.from({length:9},(_,i)=>{const u=i/8,w=2.5*(1-u)**.7*(.9+.1*u);return [k*(.12+w*.55),mix(1.3,5.5,u),.3-w]}),.05,.05,colors.white,{out:()=>[0,0,1]})
  }
  s.on('led').ball(0,5.75,.2,.22,.22,.22,'#ffb36a',0,5).rail([[-1.4,.44,-2.2],[-1.4,.44,1.8]],.05,.05,'#7fe6d2',{out:()=>[1,0,0]}).rail([[1.4,.44,-2.2],[1.4,.44,1.8]],.05,.05,'#7fe6d2',{out:()=>[1,0,0]})
  return s.mesh()
}
export function sailing(api){
  const {scene,every,use,say,give,weather}=api,trip=trips(api),boat=solarBoat(),level=-.42
  boat.rotation.order='YXZ';scene.add(boat)
  const course=new T.CatmullRomCurve3([[5,73.6],[8,84],[-4,97],[-30,103],[-58,113],[-44,136],[-20,146],[14,140],[46,128],[50,104],[30,92],[14,84]].map(([x,z])=>new T.Vector3(x,0,z)),true)
  const at=new T.Vector3(),next=new T.Vector3(),eye=new T.Vector3();let sailed=null
  // Rests at the dock and sets off when somebody climbs aboard.
  const small=copies(solarBoat(),3,scene),o=new T.Object3D();o.rotation.order='YXZ'
  every((dt,t)=>{
    const wind=weather?.wind??.25,rock=.02+.05*wind,u=sailed??0
    course.getPointAt(u%1,at);course.getPointAt((u+.004)%1,next)
    boat.position.set(at.x,level+.08*Math.sin(t*1.1),at.z);boat.rotation.set(rock*Math.sin(t*.9),Math.atan2(next.x-at.x,next.z-at.z),rock*1.4*Math.sin(t*.7+1)+(sailed===null?0:.05))
    for(let i=0;i<3;i++){const a=t*.012*(i+2)+i*2.3,x=(i-1)*52+Math.sin(a)*24,z=126+i*7+Math.cos(a)*13;o.position.set(x,level+.08*Math.sin(t+i),z);o.rotation.set(rock*Math.sin(t*.8+i),a+Math.PI/2,.05);o.updateMatrix();small.put(i,o.matrix)}
    small.done()
  })
  const spot=new T.Object3D();spot.position.set(1.2,1,api.coast(0)-1.6);scene.add(spot)
  const look=new T.Vector3()
  use(spot,'Sail the solar boat',()=>{sailed=0;trip(34,(camera,t)=>{
    sailed=.985*smooth(0,34,t)
    // Behind the mast at first, then out to one side for the city across the water.
    const swing=2.9+1.5*smooth(7,17,t)*(1-smooth(24,31,t)),turn=Math.atan2(next.x-at.x,next.z-at.z)+swing
    eye.set(at.x+Math.sin(turn)*9.5,level+3.6+1.2*Math.sin(t*.2),at.z+Math.cos(turn)*9.5)
    if(t<.1)camera.position.copy(eye);else camera.position.lerp(eye,.12)
    look.set(at.x,2.5,at.z);camera.lookAt(look)
  },whole=>{sailed=null;if(whole)give?.({name:'Boat pennant',icon:'⛵'});say(whole?'Sun in the sails, wind in the blades. Well sailed.':'Back at the dock.')})},4)
}
