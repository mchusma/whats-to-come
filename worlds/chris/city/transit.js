// Things that move: the monorail, canal boats, drones, gliders, turbines.
import {T,sculpt,colors,mix,smooth,tau,chance,polar,frame,copies,grow,vine,fern} from './kit.js'
import {roadGap,lanes,canal,bloom,ringRoad} from './ground.js'
import {stationSite,domeSites} from './street.js'

export const height=8.6
const line=new T.CatmullRomCurve3([[0,46],[24,45],[46,43.5],[66,40.5],[90,39],[112,40.5],[135,45],[158,44],[184,42],[207,43],[226,43.5],[243,46.5],[256,57],[270,65.5],[284,57],[297,46],[312,45.5],[330,46],[346,46]].map(([a,r])=>{const [x,z]=polar(a,r);return new T.Vector3(x,height,z)}),true)
line.arcLengthDivisions=600
export const loopLength=line.getLength()
export const along=(d,target)=>line.getPointAt(((d/loopLength)%1+1)%1,target)
// Where the platform is, in metres along the line.
export const stationAt=(()=>{let best=0,near=1e9;const v=new T.Vector3();for(let d=0;d<loopLength;d+=.5){along(d,v);const g=Math.hypot(v.x-stationSite[0],v.z-stationSite[1]);if(g<near){near=g;best=d}}return best})()

export function railway(s,p,b,solid){
  const points=[];for(let i=0;i<240;i++){const v=along(i/240*loopLength,new T.Vector3());points.push([v.x,height-.55,v.z])}
  // A box girder with a guide rail on top and a line of light below.
  s.place().on('paint').rail(points,.95,.8,'#d9d5ca',{closed:true})
  s.on('steel').rail(points.map(([x,y,z])=>[x,y+.46,z]),.3,.14,colors.steel,{closed:true}).rail(points.map(([x,y,z])=>[x,y-.44,z]),1.2,.08,colors.steel,{closed:true})
  s.on('led').rail(points.map(([x,y,z])=>[x,y-.5,z]),.1,.03,'#8fe6d6',{closed:true,faces:[2]})
  const v=new T.Vector3(),n=new T.Vector3()
  for(let d=0;d<loopLength;d+=12.4){
    let q=d
    const clear=()=>{along(q,v);return roadGap(v.x,v.z)>4.6&&domeSites.every(([x,z,r])=>Math.hypot(v.x-x,v.z-z)>r+1)&&(g=>g>13&&Math.abs(g-ringRoad)>3.4)(Math.hypot(v.x-bloom[0],v.z-bloom[1]))&&!lanes.some(a=>{const [x,z]=polar(a,1);return x*v.x+z*v.z>0&&Math.abs(x*v.z-z*v.x)<2.8})}
    if(![0,4.4,-4.4,2.2].some(o=>{q=d+o;return clear()}))continue
    along(q+1,n);const turn=Math.atan2(n.x-v.x,n.z-v.z),x=v.x,z=v.z
    s.place(x,0,z,turn).on('concrete').turned([[.85,0],[.85,.4],[.5,.45]],colors.pale,{n:20})
    s.on('paint').rail([[0,.4,0],[0,height*.66,0]],.72,.5,'#d9d5ca',{out:()=>[0,0,1],grow:t=>1-.2*t})
    for(const k of [-1,1])s.rail([[0,height*.62,0],[k*.42,height*.76,0],[k*.62,height-1,0]],.3,.42,'#d9d5ca',{out:()=>[0,0,1]})
    s.on('steel').rail([[-.8,height-.98,0],[.8,height-.98,0]],.7,.14,colors.steel)
    // Climbers have started up most of the legs.
    if(d%3<2)for(let k=0;k<5;k++){const a=k*1.7;vine(x+Math.sin(a)*.4,1.4+k*1.05,z+Math.cos(a)*.4,1.4,1.7,a)}
    for(let k=0;k<4;k++)fern(x+Math.sin(k*1.6)*.95,.05,z+Math.cos(k*1.6)*.95,1.3,.9)
    solid(x,z,1.3,1.3)
  }
}
export function station(s,p,b,solid,words){
  const [x,z]=stationSite,turn=Math.atan2(-x,-z),[q,l,at]=frame(p,b,x,z,turn)
  // A round platform on a concrete stem, a glass lift, and a timber roof like an open fan.
  s.place(x,0,z,turn).on('concrete').turned([[1.7,0],[1.25,.8],[.95,3.4],[1.05,5.4],[2,6.6],[4.5,7.4],[4.7,7.5],[4.7,7.9],[0,7.95]],'#d3ccbd',{n:40,soft:false})
  s.on('led').turned([[4.4,7.33],[4.55,7.4]],'#ffd9a0',{n:40})
  s.on('steel').rail(Array.from({length:30},(_,i)=>{const a=mix(-2.1,2.1,i/29);return [Math.sin(a)*4.6,9.05,Math.cos(a)*4.6]}),.07,.07,colors.steel)
  s.on('clear').sheet(1,30,(u,v)=>{const a=mix(-2.1,2.1,v);return [Math.sin(a)*4.6,mix(8,9,u),Math.cos(a)*4.6]},'#fff')
  const [lx,lz]=at(0,3.1);s.place(lx,0,lz,turn)
  for(let k=0;k<8;k++){const a=k*tau/8;s.on('paint').rail([[Math.sin(a)*1.35,0,Math.cos(a)*1.35],[Math.sin(a)*1.35,11,Math.cos(a)*1.35]],.1,.14,colors.white,{out:()=>[Math.sin(a),0,Math.cos(a)]})}
  for(const y of [2.7,5.3,7.9,10.9])s.turned([[1.3,y],[1.42,y],[1.42,y+.14],[1.3,y+.14]],colors.white,{n:24})
  s.on('clear').turned([[1.32,.2],[1.32,10.9]],'#fff',{n:24});s.on('steel').turned([[1.1,3.6],[1.1,3.8],[0,3.8]],colors.steel,{n:20}).turned([[1.1,6],[1.1,6.15],[0,6.2]],colors.steel,{n:20})
  for(let k=0;k<16;k++){const a=k*tau/16,A=[Math.sin(a),Math.cos(a)];s.on('wood').rail([[A[0]*1.3,10.7,A[1]*1.3],[A[0]*3,11.6,A[1]*3],[A[0]*4.9,11.9,A[1]*4.9]],.13,.34,'#a8713f')}
  s.on('metalroof').turned([[1,11],[3,11.85],[5.1,12.15]],'#c98d5f',{n:32});s.on('glass').sheet(3,32,(u,v)=>{const a=v*tau,r=mix(3.1,4.9,u);return [Math.sin(a)*r,mix(11.96,12.2,u),Math.cos(a)*r]},colors.cells,0,(u,v)=>[v*25,u*1.8,1,-1])
  q('box:wood','#6f4a2d',0,3.25,4.65,4.3,.75,.12);const [sx,sz]=at(0,4.74);words.push(['CITY LOOP',sx,3.25,sz,turn,3.7,.7]);q('box:lamp','#ffe0a0',0,3.68,4.72,3.6,.04,.08)
  for(const k of [-1,1])q('box:steel',colors.dark,k*1.95,1.65,4.65,.1,3.3,.1)
  for(let i=0;i<16;i++){const a=i*tau/16+.2;if(Math.cos(a)>.75)continue;const [u,v]=at(Math.sin(a)*4.3,Math.cos(a)*4.3);if(i%2)grow('bush',u,7.95,v,.65);vine(u,8.05,v,1.5,1+1.4*chance(i),a+turn)}
  solid(x+Math.sin(turn)*2.2,z+Math.cos(turn)*2.2,4,4)
}
// Glass from the seats up, white below, with a cab that leans forward.
function trainCar(nose){
  const s=sculpt(),round=(a,n=3)=>{const x=Math.sin(a),y=Math.cos(a);return [Math.sign(x)*Math.abs(x)**(2/n),Math.sign(y)*Math.abs(y)**(2/n)]}
  const at=(u,a)=>{const e=(u-.5)*2,f=nose&&e>.45?(e-.45)/.55:0,[x,y]=round(a),w=1-.42*f**2.2;return [x*1.34*w,1.45+y*1.35*(y>0?1-.38*f**2:1-.12*f),e*3.02+(y>0?-.5*f*y:0)]}
  const band=(a0,a1,color,kind,pane,n=6)=>{s.on(kind);for(const k of [-1,1])s.sheet(18,n,(u,v)=>at(u,k*mix(a0,a1,v)),color,.37,pane)}
  band(0,.72,'#e4e1d8','paint');band(.72,1.72,'#c9ccca','glass',(u,v)=>[u*5.4,.98-v*.86,1.1,1.75]);band(1.72,1.84,colors.coral,'paint',undefined,1);band(1.84,Math.PI,'#e4e1d8','paint')
  s.on('glass').sheet(8,6,(u,v)=>{const [x,y,z]=at(mix(.1,nose?.68:.9,u),mix(-.42,.42,v));return [x,y+.04,z]},colors.cells,0,(u,v)=>[v*1.4,u*5,1,-1])
  // Flat ends close the tube.
  for(const e of nose?[0,1]:[0,1])s.on(nose&&e?'glass':'paint').sheet(3,28,(u,v)=>{const q=at(e,v*tau),m=at(e,Math.PI/2);return [q[0]*u,mix(m[1],q[1],u),q[2]]},nose&&e?'#c9ccca':'#6b7274',.2,(u,v)=>[.5+u*.1,.5,1.1,1.75])
  s.on('steel').rail([[0,.05,-2.7],[0,.05,2.6]],1.1,.34,colors.dark)
  if(nose){s.on('led');for(const k of [-1,1])s.ball(k*.52,.72,3.02,.3,.12,.1,'#fff2d0',0,6)}
  return s.mesh()
}
// Four rotors, a dark carbon frame and a crate of vegetables.
const drone=()=>{
  const s=sculpt()
  s.on('paint').ball(0,0,0,.6,.26,.9,'#e4e1d8',0,7).ball(0,-.02,.36,.3,.2,.24,'#1d2426',0,5)
  for(const x of [-1,1])for(const z of [-1,1]){
    s.rail([[x*.2,.03,z*.25],[x*.8,.12,z*.75]],.07,.06,'#2b3234');s.rope([[x*.8,.08,z*.75],[x*.8,.24,z*.75]],.06,'#2b3234',{n:6,steps:1})
    s.on('steel').rope(Array.from({length:12},(_,i)=>[x*.8+Math.sin(i*tau/12)*.44,.2,z*.75+Math.cos(i*tau/12)*.44]),.02,colors.steel,{n:3,steps:12,closed:true})
    s.on('clear').turned([[0,0],[.01,0]],'#fff',{n:3}).sheet(1,14,(u,v)=>[x*.8+Math.sin(v*tau)*.42*u,.23,z*.75+Math.cos(v*tau)*.42*u],'#fff');s.on('paint')
  }
  s.on('wood').rail([[0,-.42,-.32],[0,-.42,.32]],.56,.32,'#b98a5a');s.on('leaf').ball(0,-.27,0,.48,.24,.5,'#6d9444',0,5)
  s.on('led').ball(0,.02,.5,.1,.08,.08,'#bff0e4',0,5).ball(0,.06,-.46,.09,.07,.07,'#ff8a5a',0,5)
  return s.mesh()
}
// A person under a fabric wing, held by thin battens.
const glider=()=>{
  const s=sculpt(),wing=(u,k)=>[k*u*4.9,.55+.35*u-.25*u*u,1.15-1.75*u]
  for(const k of [-1,1]){
    s.on('canvas').sheet(8,4,(u,v)=>{const [x,y,z]=wing(u,k),deep=mix(2.1,.35,u);return [x,y+.12*Math.sin(v*Math.PI)*(1-u),z-v*deep]},(u,v)=>u>.72?colors.cream:v<.5?(k>0?colors.coral:colors.sun):(k>0?colors.sun:colors.coral))
    s.on('steel').rope([[0,.55,1.15],wing(.5,k),wing(1,k)],.035,colors.steel,{n:5,steps:6}).rope([[k*.3,-.55,.3],wing(.55,k)],.012,colors.steel,{n:4,steps:1})
    for(const u of [.3,.6]){const [x,y,z]=wing(u,k);s.rope([[x,y+.03,z],[x,y+.05,z-mix(2,.4,u)]],.018,colors.steel,{n:4,steps:1})}
  }
  s.rope([[-.5,-.6,.35],[.5,-.6,.35]],.025,colors.steel,{n:5,steps:1}).rope([[-.5,-.6,.35],[0,.6,0],[.5,-.6,.35]],.02,colors.steel,{n:4,steps:6})
  s.on('canvas').ball(0,-.25,-.4,.45,.42,1.7,colors.deep,0,8);s.on('paint').ball(0,-.15,.55,.34,.34,.36,colors.cream,0,7)
  return s.mesh()
}
// A timber canal boat with a canvas hood.
function boat(){
  const s=sculpt(),w=e=>(1-Math.abs(e)**2.8)**.62
  s.on('varnish').sheet(18,10,(u,v)=>{const e=(u-.5)*2,a=(v-.5)*Math.PI;return [Math.sin(a)*1.02*w(e),.62+.42*Math.abs(e)**3-Math.cos(a)*.52*w(e),e*2.6]},'#8a4a24')
  for(const k of [-1,1])s.on('wood').rail(Array.from({length:19},(_,i)=>{const e=i/9-1;return [k*1.04*w(e*.995),.64+.42*Math.abs(e)**3,e*2.6]}),.1,.08,'#c39a6b')
  s.on('teak').sheet(4,2,(u,v)=>{const e=mix(-.75,.75,u);return [mix(-.95,.95,v)*w(e),.42,e*2.6]},'#b58a62')
  for(const z of [-1.2,-.1,1])s.on('wood').rail([[-.9,.62,z],[.9,.62,z]],.4,.06,'#a97b50')
  s.on('canvas').sheet(6,10,(u,v)=>{const a=(v-.5)*Math.PI;return [Math.sin(a)*.95,.72+Math.cos(a)**.8*1.25,mix(-1.6,.5,u)]},(u,v)=>Math.floor(v*8)%2?'#e8dcc2':colors.teal)
  for(const z of [-1.58,-.55,.48])s.on('brass').rope(Array.from({length:9},(_,i)=>{const a=(i/8-.5)*Math.PI;return [Math.sin(a)*.93,.7+Math.max(0,Math.cos(a))**.8*1.23,z]}),.025,colors.brass,{n:5,steps:12})
  s.on('brass').rope([[0,.95,2.35],[0,1.6,2.4]],.03,colors.brass,{n:5,steps:1});s.on('led').ball(0,1.7,2.4,.24,.3,.24,'#ffcf86',0,6)
  return s.mesh()
}
// Five on land where the wind comes over the hills, five standing in the sea.
const turbineSites=[...[[262,79,31],[280,79,35],[226,77,25],[303,77,27],[349,74,29]].map(([a,r,h])=>[...polar(a,r),h]),[-74,104,34],[-41,121,38],[-8,132,42],[27,122,38],[62,108,34]]
export function turbines(s){
  for(const [x,z,h] of turbineSites){
    const sea=z>90
    s.place(x,0,z,Math.atan2(-x,-z)).on('concrete').turned(sea?[[1.5,-7],[1.5,1.5],[0,1.55]]:[[1.3,0],[1.3,.4],[0,.42]],sea?colors.sun:colors.pale,{n:18})
    s.on('paint').rope([[0,.3,0],[0,h*.5,0],[0,h,0]],t=>mix(.52,.24,t),'#e9e7e0',{n:12,steps:4}).ball(0,h+.05,-.15,.95,.95,2.6,'#e9e7e0',0,10)
    s.on('led').ball(0,h+.62,-.5,.2,.2,.2,'#ff5a46',0,5)
  }
}

export function traffic({scene,every,weather}){
  const spun=turbineSites.map((_,i)=>i)
  const o=new T.Object3D(),v=new T.Vector3(),n=new T.Vector3()
  o.rotation.order='YXZ'
  const many=(group,count)=>copies(group,count,scene)
  const noses=many(trainCar(true),4),middles=many(trainCar(false),4),boats=many(boat(),4),drones=many(drone(),16),wings=many(glider(),5)
  const blade=sculpt()
  for(let k=0;k<3;k++){
    blade.place(0,0,0,0,1,0,k*tau/3).on('paint')
    for(const f of [-1,1])blade.sheet(12,4,(u,w)=>{const c=mix(.95,.2,u)*Math.min(1,.4+u*5),e=(w-.5)*2,tw=mix(.5,.05,u),x=e*c/2+.12*Math.sin(u*3),d=f*.1*(1-e*e)*(1-.7*u);return [x*Math.cos(tw)-d*Math.sin(tw),u*9.6,x*Math.sin(tw)+d*Math.cos(tw)]},u=>u>.9?colors.coral:'#eceae3')
  }
  blade.place().on('paint').ball(0,0,.15,.85,.85,1.1,'#e9e7e0',0,9)
  const rotors=many(blade.mesh(),turbineSites.length)
  const trains={at:[stationAt,stationAt+loopLength/2],held:false}
  every((dt,t)=>{
    for(let k=0;k<2;k++){
      if(!(trains.held&&k===0))trains.at[k]+=dt*7.4
      for(let c=0;c<4;c++){
        const d=trains.at[k]-c*6.25
        along(d,v);along(d+1,n)
        o.position.set(v.x,height+.02+.03*Math.sin(t*5+c),v.z)
        o.rotation.set(0,Math.atan2(n.x-v.x,n.z-v.z)+(c===3?Math.PI:0),0);o.scale.setScalar(1);o.updateMatrix()
        const end=c===0||c===3;(end?noses:middles).put(k*2+(end?c/3:c-1),o.matrix)
      }
    }
    noses.done();middles.done()
    for(let i=0;i<4;i++){
      // Out along one bank, a slow turn at the end, and home along the other.
      const side=i%2?1:-1,f=(t*.012+i*.27)%2,g=f<.05?f+2:f,u=.42+.5*(f<1?f:2-f),turn=Math.PI*(smooth(.95,1.05,g)+smooth(1.95,2.05,g))
      const [x,z]=canal(side,u),[a,b]=canal(side,Math.min(1,u+.01)),w=.72*Math.cos(turn),l=Math.hypot(a-x,b-z)||1
      o.position.set(x-(b-z)/l*w,.2+.05*Math.sin(t*1.7+i),z+(a-x)/l*w);o.rotation.set(.02*Math.sin(t*1.3+i),Math.atan2(a-x,b-z)+turn,.04*Math.sin(t*1.1+i));o.scale.setScalar(.8);o.updateMatrix();boats.put(i,o.matrix)
    }
    boats.done()
    for(let i=0;i<16;i++){
      const r=16+chance(i)*46,w=(.05+.05*chance(i+9))*(i%2?1:-1)*20/r,a=t*w+i*1.9,y=9+chance(i+4)*17+Math.sin(t*.6+i)*.8
      o.position.set(Math.cos(a)*r,y,Math.sin(a)*r*.9);if(Math.hypot(o.position.x-bloom[0],o.position.z-bloom[1])<13)o.position.y=54+i
      o.rotation.set(.14,-a+(w>0?0:Math.PI),.05*Math.sin(t+i));o.scale.setScalar(1);o.updateMatrix();drones.put(i,o.matrix)
    }
    drones.done()
    for(let i=0;i<5;i++){
      const a=t*.055+i*tau/5,r=50+13*Math.sin(i*2),y=30+7*Math.sin(t*.13+i*2)
      o.position.set(Math.cos(a)*r,y,-12+Math.sin(a)*r);o.rotation.set(.05*Math.sin(t*.7+i),-a,.32+.08*Math.sin(t*.5+i));o.scale.setScalar(1.15);o.updateMatrix();wings.put(i,o.matrix)
    }
    wings.done()
    // The blades turn with the wind there is, and a gust reaches one after the other.
    const wind=weather?.wind??.25
    turbineSites.forEach(([x,z,h],i)=>{
      const turn=Math.atan2(-x,-z);spun[i]+=dt*(.12+2.1*wind)*(.8+.35*Math.sin(t*.31+x*.03+z*.02))
      o.position.set(x+Math.sin(turn)*1.1,h,z+Math.cos(turn)*1.1);o.rotation.set(0,turn,spun[i]);o.scale.setScalar(h/30);o.updateMatrix();rotors.put(i,o.matrix)
    })
    rotors.done()
  })
  return trains
}
