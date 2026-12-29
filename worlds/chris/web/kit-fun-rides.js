// The fairground: rides that go round, down, along and off with a bang.
import * as T from './vendor/three.js'
import {TAU,build,plain,moving,riders,me,line,dyed,pile,mix,clamp,ease,oval} from './kit-vehicles-parts.js'
import {ride,trail} from './kit-vehicles-drive.js'
import {rails} from './kit-vehicles-train.js'
import {pond} from './water.js'

export const dark='#17191b',brass='#d9a441',silver='#d9dde0',cream='#f3ead3'
export const across=[0,0,Math.PI/2],ahead=[Math.PI/2,0,0]
export const both=f=>{f(-1);f(1)}
const bright=['#d5402f','#f2b52c','#2a7f8a','#8a4a9c','#5d9a3c','#e87f3a']
// From a block's own metres to the land's, and back.
export const toLand=(thing,tools,v)=>{thing.updateWorldMatrix(true,false);return tools.scene.worldToLocal(thing.localToWorld(v))}
export const toBlock=(thing,tools,v)=>{thing.updateWorldMatrix(true,false);return thing.worldToLocal(tools.scene.localToWorld(v))}
export const cat=(pose='cheer',size=.86,at=[0,0,0])=>riders([{at,size,pose,...me()}])
export const gone=m=>{m.removeFromParent();m.geometry.dispose()}
// Many copies of one small group, each its own place. One draw per material.
export function copies(group,n){
  const all=[]
  for(const m of [...group.children]){const i=new T.InstancedMesh(m.geometry,m.material,n);i.frustumCulled=false;i.castShadow=true;all.push(i)}
  const out=new T.Group();out.add(...all)
  out.put=(k,o)=>{o.updateMatrix();for(const i of all)i.setMatrixAt(k,o.matrix)}
  out.paint=(k,c)=>{for(const i of all)if(i.material===dyed('paint'))i.setColorAt(k,new T.Color(c))}
  out.done=()=>{for(const i of all)i.instanceMatrix.needsUpdate=true}
  return out
}

// Someone sliding along a line. Falls faster the lower it gets.
// eye(session) may place the camera itself. seat lifts the rider off the line.
function along(thing,tools,way,{start=0,end=way.long,push=2,drag=.12,most=16,seat=.1,pose='cheer',hint,exit,back=4.2,high=1.7,finish,each}){
  const you=cat(pose),p=new T.Vector3(),f=new T.Vector3(),at=new T.Vector3(),look=new T.Vector3()
  let d=start,v=push,quick=true,done=false
  you.castShadow=true;thing.add(you)
  ride(tools,{hint,exit:exit??'Get off',steer:false,
    left(){gone(you);finish(done)},
    frame(camera,dt,input,session){
      way.along(d,f)
      v=clamp(v-f.y*9.8*dt-v*drag*dt,push*.6,most);d+=v*dt
      way.seat(you,Math.min(d,end),0,seat)
      each?.(you,dt,v,f,session)
      toLand(thing,tools,p.copy(you.position));way.along(Math.min(d,end),f);f.transformDirection(thing.matrixWorld)
      const far=back+v*.12
      at.set(p.x-f.x*far,Math.max(.8,p.y+high-f.y*far*.75),p.z-f.z*far)
      if(quick){camera.position.copy(at);look.copy(p);quick=false}else{camera.position.lerp(at,ease(dt,6));look.lerp(p,ease(dt,14))}
      camera.lookAt(look.x,look.y+.5,look.z)
      if(d>=end){done=true;session.end()}
    }})
}

// Roller coaster.
const loopTrack=[[-9,1.3,10],[-1,1.2,11],[7,1.6,10.4],[13,4.6,7],[15.4,8.6,1],[13,11.4,-6],[6.5,11.8,-9.6],[0,7,-9.4],[-5,2.2,-7.4],[-9.6,2.4,-9.6],[-14.6,6.4,-7.8],[-15.6,7.6,-1.6],[-11,5,1.8],[-4,2,.6],[2.4,4.2,-2.4],[7.4,5.6,.6],[5,4,4.6],[-1.6,2,4.8],[-8,3.8,3.8],[-14.4,3.4,5.4]]
const coaster={
  name:'roller coaster',also:['rollercoaster','coaster'],about:'Give it a list of [x, height, z] points and it builds the track. It runs by itself, and you can ride in front.',
  options:{points:loopTrack,color:'#d5402f',track:'#f2b52c',supports:'#f3efe4',cars:4},size:[34,12.5,24],moves:true,
  make({points,color,track,supports,cars}){
    const list=(Array.isArray(points)&&points.length>3?points:loopTrack).map(p=>p.length>2?p:[p[0],2,p[1]])
    const thing=new T.Group(),way=line(list),v=new T.Vector3(),z=new T.Vector3(),z2=new T.Vector3()
    // How far each bit of track leans into its bend, and how fast the cars run there.
    const n=400,lean=[],speed=[],top=Math.max(...list.map(p=>p[1]))
    for(let i=0;i<n;i++){
      const d=i/n*way.long;way.along(d-1.5,z);way.along(d+1.5,z2)
      lean.push(clamp((z.x*z2.z-z.z*z2.x)*2.1,-.95,.95))
      speed.push(Math.max(z2.y>.12&&way.at(d,v).y>1.4?4.2:4,Math.sqrt(Math.max(0,2*9.8*(top+.7-way.at(d,v).y)))*.86))
    }
    for(let pass=0;pass<24;pass++)for(const a of [lean,speed]){const b=a.slice();for(let i=0;i<n;i++)a[i]=(b[(i+n-1)%n]+b[i]*2+b[(i+1)%n])/4}
    const read=(a,d)=>{const t=((d/way.long%1)+1)%1*n,i=Math.floor(t);return mix(a[i%n],a[(i+1)%n],t-i)}
    const o=new T.Object3D(),q=new T.Vector3()
    const draw=p=>{
      const many=p.fine?Math.round(way.long/.7):40,sides=[[],[],[]]
      for(let i=0;i<many;i++){
        const d=i/many*way.long;way.seat(o,d,read(lean,d));o.updateMatrix()
        ;[[-.5,0],[.5,0],[0,-.42]].forEach(([x,y],k)=>sides[k].push(q.set(x,y,0).applyMatrix4(o.matrix).clone()))
        if(p.fine&&i%2===0){const [a,b,c]=sides.map(s=>s.at(-1).toArray());p.bar('paint',track,a,b,.035,4).bar('paint',track,a,c,.03,4).bar('paint',track,b,c,.03,4)}
        // A trestle down to the grass, unless another bit of track is in the way.
        if(i%(p.fine?7:5)===0){
          const a=o.position,clear=sides[2].slice(0,-9).every(s=>Math.hypot(s.x-a.x,s.z-a.z)>1.1||s.y>a.y)
          if(a.y>1.5&&clear){
            const s=way.along(d,z),side=.16*a.y+.3,l=Math.hypot(s.x,s.z)||1
            both(k=>p.bar('paint',supports,[a.x,a.y-.45,a.z],[a.x-s.z/l*side*k,0,a.z+s.x/l*side*k],.075,7).rod('concrete','#b5b0a6',[a.x-s.z/l*side*k,.06,a.z+s.x/l*side*k],.26,.12))
            if(a.y>3.4)p.bar('paint',supports,[a.x-s.z/l*side*.5,a.y*.5,a.z+s.x/l*side*.5],[a.x+s.z/l*side*.5,a.y*.5,a.z-s.x/l*side*.5],.05,5)
          }
        }
      }
      p.tube('paint',track,sides[0],.06,true,many).tube('paint',track,sides[1],.06,true,many).tube('paint',track,sides[2],.12,true,many)
    }
    const steel=new T.LOD();steel.addLevel(build(draw),0);steel.addLevel(plain(draw,1.2),75,.05);thing.add(steel)
    // The station: a deck beside the lowest straight, with a striped roof.
    const at=new T.Vector3(...list[0]).lerp(new T.Vector3(...list[1]),.5),to=new T.Vector3(...list[1]).sub(new T.Vector3(...list[0])),turn=Math.atan2(to.x,to.z)
    const deck=build(p=>p.at(at.x,0,at.z,turn,()=>{
      const y=Math.max(.35,at.y-.35)
      both(s=>{
        p.box('teak','#a8794c',[s*1.6,y-.06,0],[1.7,.12,7]);for(let i=0;i<3;i++)p.box('wood','#7a5a3d',[s*1.6,y/2,-3+i*3],[1.5,y,.16])
        for(const z of [-3.2,0,3.2])p.bar('paint',supports,[s*2.35,y,z],[s*2.35,y+3,z],.07)
        p.bar('paint',track,[s*2.35,y+.95,-3.2],[s*2.35,y+.95,3.2],.04)
        for(let i=0;i<7;i++)p.box('canvas',i%2?cream:color,[s*1.3,y+3.36,-3+i],[2.75,.05,1],[0,0,-s*.24])
        for(let i=0;i<9;i++)p.ball('lamp','#ffe2a0',[s*2.62,y+2.95,-3.4+i*.85],.07)
      })
      for(let i=0;i<Math.max(1,Math.round(y/.2));i++)p.box('teak','#a8794c',[1.6,y-.1-i*.2,3.7+i*.3],[1.6,.08,.34])
    }))
    thing.add(deck)
    const train=[]
    for(let i=0;i<clamp(cars|0,1,8);i++){
      const g=build(p=>{
        p.side('paint',color,[[-.85,.1,.1],[.85,.1,.08],[i?.85:1.25,.42,.12],[.72,.72,.08],[.6,.5],[-.6,.42],[-.72,1.05,.08],[-.9,1,.08]],1.06,{soft:.09})
        p.soft('paint',cream,[0,.32,.02],[1.12,.07,1.5],.03).soft('paint',dark,[0,.5,-.3],[.9,.14,.55],.05).soft('paint',dark,[0,.8,-.62],[.9,.6,.12],.05)
        p.bar('chrome',silver,[-.45,.86,.22],[.45,.86,.22],.03)
        both(s=>{for(const z of [-.55,.55])p.rod('steel','#777d80',[s*.5,.06,z],.13,.08,across)})
        if(!i)p.ball('lamp','#fff1cf',[-.28,.42,1.16],.08).ball('lamp','#fff1cf',[.28,.42,1.16],.08)
      })
      g.add(riders([-.25,.25].map((x,k)=>({at:[x,.62,-.24],size:.72,pose:'cheer',look:i*2+k+1})).filter((_,k)=>i||k)))
      train.push(g);thing.add(g)
    }
    Object.assign(thing.userData,{way,train,read,lean,speed,at:0,station:at.toArray(),turn})
    return thing
  },
  solids:({points})=>{
    const [a,b]=Array.isArray(points)&&points.length>3?points:loopTrack,z=(a[2]+b[2])/2||0
    return [{x:(a[0]+b[0])/2,z,w:3.4,d:6.6,turn:Math.atan2(b[0]-a[0],b[2]-a[2]),top:3}]
  },
  update(thing,dt){
    const u=thing.userData
    u.at=(u.at+u.read(u.speed,u.at)*dt)%u.way.long
    u.train.forEach((c,i)=>{const d=u.at-i*1.95;u.way.seat(c,d,u.read(u.lean,d),.12)})
  },
  use:{label:'Ride the roller coaster',reach:5,at:[-5,13.2],run(thing,tools){
    const u=thing.userData,front=u.train[0],you=cat('cheer',.78,[-.25,.62,-.22]),eye=new T.Vector3(),look=new T.Vector3(),smooth=new T.Vector3(),q=new T.Quaternion()
    // Everyone boards at the station.
    u.at=u.way.long*.985;front.add(you)
    let quick=true
    ride(tools,{hint:'Hands up! E to get off',exit:'Get off',steer:false,
      left(){gone(you);const [x,,z]=u.station,p=toLand(thing,tools,new T.Vector3(x+Math.cos(u.turn)*3.6,0,z-Math.sin(u.turn)*3.6));tools.hero.go(p.x,p.z)},
      frame(camera,dt){
        front.updateWorldMatrix(true,false)
        tools.scene.worldToLocal(front.localToWorld(eye.set(.1,2.6,-3.7)));tools.scene.worldToLocal(front.localToWorld(look.set(0,.7,7)))
        if(quick){camera.position.copy(eye);smooth.copy(look);quick=false}else{camera.position.lerp(eye,ease(dt,16));smooth.lerp(look,ease(dt,8))}
        // Lean with the car, but only some of the way.
        camera.up.set(0,1,0).applyQuaternion(front.getWorldQuaternion(q)).lerp(new T.Vector3(0,1,0),.45).normalize()
        camera.lookAt(smooth);camera.up.set(0,1,0)
      }})
  }}
}

// Ferris wheel.
const ferris={
  name:'ferris wheel',also:['big wheel','observation wheel'],about:'Turns slowly with creatures in every cabin and lights up at night. Ride it for the view.',
  options:{radius:7.5,color:'#f3efe4',cabins:12},size:[17,17.4,5],moves:true,
  make({radius,color,cabins}){
    const R=clamp(radius,3,30),n=clamp(Math.round(cabins),4,24),up=R+1.9,thing=new T.Group()
    const draw=p=>{
      both(s=>{
        p.hoop('paint',color,[0,0,s*.85],R,.09).hoop('paint',color,[0,0,s*.85],R*.86,.06).hoop('paint','#d5402f',[0,0,s*.7],R*.32,.07)
        for(let i=0;i<n*2;i++){
          const a=i/n/2*TAU,x=Math.sin(a),y=Math.cos(a),b=a+TAU/n/4
          if(i%2===0)p.bar('paint',color,[x*.3,y*.3,s*.7],[x*R,y*R,s*.85],.055)
          p.bar('steel',silver,[Math.sin(a)*R*.86,Math.cos(a)*R*.86,s*.85],[Math.sin(b)*R,Math.cos(b)*R,s*.85],.03,4).bar('steel',silver,[Math.sin(b)*R,Math.cos(b)*R,s*.85],[Math.sin(a+TAU/n/2)*R*.86,Math.cos(a+TAU/n/2)*R*.86,s*.85],.03,4)
          p.ball('lamp',i%2?'#ffd98a':'#fff3cf',[x*R,y*R,s*.98],.1)
          if(i%2===0)for(const k of [.5,.68])p.ball('lamp','#ffd98a',[x*R*k,y*R*k,s*.86],.075)
        }
      })
      for(let i=0;i<n;i++){const a=i/n*TAU;p.bar('steel',silver,[Math.sin(a)*R,Math.cos(a)*R,-.95],[Math.sin(a)*R,Math.cos(a)*R,.95],.06)}
      p.rod('steel','#8d9497',[0,0,0],.42,2.2,ahead).rod('paint','#d5402f',[0,0,1.12],.5,.1,ahead).rod('brass',brass,[0,0,1.2],.24,.1,ahead)
    }
    const wheel=moving(build(draw),draw,2,70)
    wheel.position.y=up
    const base=p=>{
      both(s=>{
        both(k=>p.bar('paint',color,[0,up,s*1.5],[k*R*.5,.1,s*2.1],.17,10).rod('concrete','#b5b0a6',[k*R*.5,.12,s*2.1],.5,.24))
        p.bar('paint',color,[-R*.25,up*.5,s*1.8],[R*.25,up*.5,s*1.8],.08).rod('brass',brass,[0,up,s*1.62],.36,.2,ahead)
      })
      p.box('teak','#a8794c',[0,.18,0],[R*.62,.1,2.6]).box('teak','#a8794c',[0,.09,1.55],[R*.4,.1,.5])
      both(s=>p.bar('paint','#2a7f8a',[s*R*.3,1.1,-1.2],[s*R*.3,1.1,1.2],.04).bar('paint','#2a7f8a',[s*R*.3,.2,-1.2],[s*R*.3,1.1,-1.2],.04).bar('paint','#2a7f8a',[s*R*.3,.2,1.2],[s*R*.3,1.1,1.2],.04))
      // A little ticket booth.
      p.at(R*.62,0,2.6,-.3,()=>{p.soft('paint','#2a7f8a',[0,.6,0],[1.2,1.2,1],.05).box('wood','#d8b07a',[0,1.2,.1],[1.4,.07,1.3]);both(s=>p.bar('paint',cream,[s*.55,1.2,.45],[s*.55,2.3,.45],.04).bar('paint',cream,[s*.55,1.2,-.45],[s*.55,2.3,-.45],.04));for(let i=0;i<5;i++)p.box('canvas',i%2?cream:'#d5402f',[-.6+i*.3,2.38,.1],[.3,.05,1.5],[.14,0,0])})
    }
    const cabin=build(p=>{
      p.soft('paint','#ffffff',[0,-1.28,0],[1.36,.62,1.1],.16).side('paint','#ffffff',[[-.56,-.1],[.56,-.1],[.4,.06,.1],[-.4,.06,.1]],1.44,{soft:.05})
      both(s=>both(k=>p.bar('chrome',silver,[s*.62,-1,k*.48],[s*.62,-.08,k*.48],.026)));p.bar('chrome',silver,[-.68,-.94,.54],[.68,-.94,.54],.028).bar('chrome',silver,[-.68,-.94,-.54],[.68,-.94,-.54],.028)
      p.soft('wood','#b98a55',[0,-1.12,-.3],[1.2,.08,.4],.02).bar('steel','#8d9497',[0,0,-.4],[0,0,.4],.09)
    })
    const boxes=copies(cabin,n);for(let i=0;i<n;i++)boxes.paint(i,bright[i%bright.length])
    // Three sets of passengers take turns in the cabins.
    const crews=[0,1,2].map(k=>copies(new T.Group().add(riders([-.3,.3].map((x,i)=>({at:[x,-1.02,-.22],size:.68,look:k*4+i*3,pose:(k+i)%3?'sit':'cheer'})))),Math.ceil(n/3)))
    const still=moving(build(base),base,1.5,70)
    thing.add(wheel,still,boxes,...crews)
    Object.assign(thing.userData,{wheel,boxes,crews,n,R,up,turn:0,o:new T.Object3D(),slot:-1})
    ferris.update(thing,0)
    return thing
  },
  solids:({radius})=>[{x:0,z:0,w:radius*1.25,d:4.6,top:3},{x:radius*.62,z:2.6,w:1.3,d:1.1,turn:-.3,top:2}],
  update(thing,dt){
    const u=thing.userData,{o}=u
    u.turn+=dt*.13;u.wheel.rotation.z=-u.turn
    for(let i=0;i<u.n;i++){
      const a=i/u.n*TAU+u.turn
      o.position.set(Math.sin(a)*u.R,u.up+Math.cos(a)*u.R,0);o.rotation.z=Math.sin(u.turn*3+i)*.035;o.scale.setScalar(1);u.boxes.put(i,o)
      if(i===u.slot)o.scale.setScalar(0)
      u.crews[i%3].put(Math.floor(i/3),o)
    }
    u.boxes.done();u.crews.forEach(c=>c.done())
  },
  use:{label:'Ride the big wheel',reach:4,run(thing,tools){
    const u=thing.userData,you=cat('sit',.82,[0,-1.02,-.2]),p=new T.Vector3(),look=new T.Vector3()
    // The cabin nearest the ground opens for you.
    let best=0,low=9
    for(let i=0;i<u.n;i++){const c=Math.cos(i/u.n*TAU+u.turn);if(c<low){low=c;best=i}}
    u.slot=best;thing.add(you)
    ride(tools,{hint:'Round and round. Left and right look about. E to get off',exit:'Get off',
      left(){u.slot=-1;gone(you);const q=toLand(thing,tools,p.set(0,0,4));tools.hero.go(q.x,q.z)},
      frame(camera,dt,input,session){
        const a=best/u.n*TAU+u.turn
        session.look=(session.look??0)-input.x*dt*1.4
        you.position.set(Math.sin(a)*u.R,u.up+Math.cos(a)*u.R,0)
        const s=session.look,far=7
        toLand(thing,tools,p.copy(you.position).add(new T.Vector3(Math.sin(s+.12)*far,.5,Math.cos(s+.12)*far)))
        toLand(thing,tools,look.copy(you.position).add(new T.Vector3(-Math.sin(s+.12)*4,-.7,-Math.cos(s+.12)*4)))
        camera.position.copy(p);camera.position.y=Math.max(1,p.y);camera.lookAt(look)
      }})
  }}
}

// Carousel.
function horse(p){
  const coat='#ffffff',mane='#5b3a26'
  p.ball('paint',coat,[0,0,-.02],.5,[.52,.56,1.06]).ball('paint',coat,[0,.02,.36],.32,[.78,1,.9]).ball('paint',coat,[0,.05,-.4],.34,[.84,1,.95])
  p.loft('paint',coat,[[0,.17,.24],[.3,.14,.19],[.62,.11,.13]],(w,h)=>oval(w,h,0,2,12),{at:[0,.1,.4],rot:[-1.02,0,0]})
  p.loft('paint',coat,[[-.14,.1,.13],[.06,.125,.15],[.3,.08,.095],[.42,.068,.075]],(w,h)=>oval(w,h,0,2,12),{at:[0,.72,.74],rot:[.6,0,0]})
  both(s=>{
    p.add(new T.ConeGeometry(.045,.16,6),'paint',coat,[s*.07,.9,.66],[-.2,0,-s*.15]).ball('paint',dark,[s*.112,.75,.8],.028)
    // Galloping legs.
    p.bar('paint',coat,[s*.16,-.12,.42],[s*.17,-.26,.78],.075,8).bar('paint',coat,[s*.17,-.26,.78],[s*.17,-.56,.7],.05,7).rod('paint',dark,[s*.17,-.6,.69],.065,.09)
    p.bar('paint',coat,[s*.17,-.1,-.42],[s*.18,-.36,-.62],.085,8).bar('paint',coat,[s*.18,-.36,-.62],[s*.18,-.62,-.9],.05,7).rod('paint',dark,[s*.18,-.65,-.93],.065,.09,[.6,0,0])
  })
  for(let i=0;i<7;i++)p.ball('wood',mane,[0,.3+i*.095,.42+i*.045],.1,[.5,1,.9])
  p.tube('wood',mane,[[0,.18,-.7],[0,.12,-.92],[0,-.2,-1.02],[0,-.38,-.96]],.075)
  p.soft('brass',brass,[0,.29,-.02],[.4,.05,.5],.02).soft('varnish','#a8322a',[0,.33,-.04],[.3,.09,.42],.04).hoop('brass',brass,[0,.02,.18],.285,.02,[0,0,0]).hoop('brass',brass,[0,.64,.95],.085,.013,[.6,0,0])
  p.rod('brass',brass,[0,.75,.08],.028,3.4)
}
const carousel={
  name:'carousel',also:['merry go round','roundabout','carrousel'],about:'Carved horses that rise and fall under a striped top. Hop on one.',
  options:{color:'#b8322a',second:cream,horses:10},size:[9,6.4,9],moves:true,
  make({color,second,horses}){
    const thing=new T.Group(),n=clamp(Math.round(horses),4,20),spin=new T.Group()
    const draw=p=>{
      p.rod('teak','#b08358',[0,.36,0],4,.12,undefined,4,40).rod('paint',color,[0,.27,0],4.08,.1,undefined,4.08,40).hoop('brass',brass,[0,.4,0],4.05,.045,ahead)
      p.rod('paint',second,[0,2.3,0],.95,3.8,undefined,.95,12)
      for(let i=0;i<12;i++){const a=(i+.5)/12*TAU;p.box('chrome','#dfe9ec',[Math.sin(a)*.94,2.3,Math.cos(a)*.94],[.36,2.2,.02],[0,a,0]).box('brass',brass,[Math.sin(i/12*TAU)*.95,2.3,Math.cos(i/12*TAU)*.95],[.06,3.7,.06],[0,i/12*TAU,0])}
      // A canvas top in slices, with a scalloped edge and bulbs.
      const m=16
      for(let i=0;i<m;i++){
        const a=i/m*TAU,b=(i+1)/m*TAU,c=(a+b)/2,g=new T.BufferGeometry(),pt=(r,y,t)=>[Math.sin(t)*r,y,Math.cos(t)*r]
        g.setAttribute('position',new T.Float32BufferAttribute([...pt(4.3,4.35,a),...pt(4.3,4.35,b),...pt(2,5,a),...pt(4.3,4.35,b),...pt(2,5,b),...pt(2,5,a),...pt(2,5,a),...pt(2,5,b),...pt(.05,5.9,c)],3));g.computeVertexNormals()
        p.add(g,'canvas',i%2?second:color)
        p.soft('paint',i%2?color:second,[Math.sin(c)*4.26,4.2,Math.cos(c)*4.26],[1.68,.46,.07],.03,[0,c,0]).rod('paint',i%2?color:second,[Math.sin(c)*4.26,3.98,Math.cos(c)*4.26],.36,.06,[Math.PI/2,c,0])
        p.ball('lamp','#ffe2a0',[Math.sin(c)*4.33,4.2,Math.cos(c)*4.33],.09).ball('lamp','#ffe2a0',[Math.sin(a)*4.33,4.36,Math.cos(a)*4.33],.07).ball('brass',brass,[Math.sin(c)*4.33,3.72,Math.cos(c)*4.33],.06)
      }
      p.rod('brass',brass,[0,6,0],.05,.5).ball('brass',brass,[0,6.3,0],.13)
    }
    spin.add(moving(build(draw),draw,1.6,55))
    const herd=copies(build(horse),n)
    for(let i=0;i<n;i++)herd.paint(i,['#f6f1e6','#8f5b3a','#d9b98c','#4b4f57','#e9ddc6','#b06a4a'][i%6])
    const crews=[0,1].map(k=>copies(new T.Group().add(riders([{at:[0,.42,-.06],size:.72,look:k*5+2,pose:k?'sit':'cheer'}])),Math.ceil(n/2)))
    spin.add(herd,...crews)
    thing.add(spin,build(p=>p.rod('paving','#c4b59b',[0,.1,0],4.5,.2,undefined,4.4,40)))
    Object.assign(thing.userData,{spin,herd,crews,n,o:new T.Object3D(),mine:-1,seats:[]})
    carousel.update(thing,0,0)
    return thing
  },
  solids:()=>[{x:0,z:0,w:6.4,d:6.4,top:5},{x:0,z:0,w:6.4,d:6.4,turn:Math.PI/4,top:5}],
  update(thing,dt,time){
    const u=thing.userData,{o}=u
    u.spin.rotation.y+=dt*.42
    for(let i=0;i<u.n;i++){
      const a=i/u.n*TAU,r=i%2?2.95:3.35
      o.position.set(Math.sin(a)*r,1.42+Math.sin(time*2+i*2.1)*.24,Math.cos(a)*r);o.rotation.y=a+Math.PI/2;o.scale.setScalar(1);u.herd.put(i,o)
      if(i===u.mine){(u.seat??=new T.Object3D()).position.copy(o.position);u.seat.rotation.copy(o.rotation)}
      // Every third horse waits for somebody.
      if(i===u.mine||i%3===2)o.scale.setScalar(0)
      u.crews[i%2].put(i>>1,o)
    }
    u.herd.done();u.crews.forEach(c=>c.done())
  },
  use:{label:'Hop on the carousel',reach:3,run(thing,tools){
    const u=thing.userData,you=cat('cheer',.8,[0,.42,-.06]),p=new T.Vector3(),look=new T.Vector3()
    u.mine=2;u.spin.add(you)
    ride(tools,{hint:'Giddy up! E to hop off',exit:'Hop off',steer:false,
      left(){u.mine=-1;gone(you);const q=toLand(thing,tools,p.set(0,0,5.6));tools.hero.go(q.x,q.z)},
      frame(camera){
        if(!u.seat)return
        you.position.copy(u.seat.position);you.rotation.copy(u.seat.rotation);you.updateWorldMatrix(true,false)
        tools.scene.worldToLocal(you.localToWorld(p.set(-3.6,1.5,-1.7)));tools.scene.worldToLocal(you.localToWorld(look.set(.2,.7,.4)))
        camera.position.copy(p);camera.lookAt(look)
      }})
  }}
}

// A chute between two rims, following a line. cut is the half circle's radius.
function flume(p,way,color,trim,cut=.5,kind='paint',steps=Math.round(way.long*1.6)){
  const o=new T.Object3D(),v=new T.Vector3(),at=[],index=[],m=p.fine?9:3,rim=[[],[]]
  if(!p.fine)steps=Math.max(4,Math.round(steps/5))
  for(let i=0;i<=steps;i++){
    way.seat(o,i/steps*way.long);o.updateMatrix()
    // Down the inside, and back up the outside.
    for(const r of [cut,cut+.05])for(let k=0;k<=m;k++){
      const a=-1.65+k/m*3.3,q=v.set(Math.sin(a)*r,cut-Math.cos(a)*r,0).applyMatrix4(o.matrix)
      at.push(q.x,q.y,q.z)
    }
    both(s=>rim[s>0?1:0].push(v.set(Math.sin(1.65)*cut*s,cut-Math.cos(1.65)*cut,0).applyMatrix4(o.matrix).clone()))
    if(i<steps)for(let k=0;k<m;k++){
      const w=(m+1)*2,a=i*w+k,b=a+m+1
      index.push(a,a+w,a+1,a+1,a+w,a+w+1,b,b+1,b+w,b+1,b+w+1,b+w)
    }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setIndex(index);g.computeVertexNormals()
  p.add(g,kind,color)
  for(const r of rim)p.tube('paint',trim,r,.045,false,steps)
}
const ladder=(p,x,z,y,back,color,wide=.42)=>{
  both(s=>p.bar('paint',color,[x+s*wide,0,z-back],[x+s*wide,y+.9,z-back*.0],.04).bar('paint',color,[x+s*wide,.9,z-back],[x+s*wide,y+.9,z],.025))
  const n=Math.round(y/.3);for(let i=1;i<=n;i++){const t=i/n*y/(y+.9);p.box('steel','#b9bfc2',[x,(y+.9)*t,z-back*(1-t)],[wide*2,.05,.2])}
}
const chute=line([[0,3,-1.5],[0,2.95,-.9],[0,2.2,.1],[0,1.1,1.5],[0,.42,2.5],[0,.34,3.3]],false)
const slide={
  name:'slide',also:['playground slide'],about:'A shiny playground slide with a roofed top.',options:{color:'#d5402f',second:'#2a7f8a'},size:[1.7,5.1,6.2],moves:true,
  make({color,second}){
    const draw=p=>{
      flume(p,chute,color,brass,.42)
      p.box('teak','#a8794c',[0,2.94,-2],[1.3,.09,1.1]);ladder(p,0,-2.5,2.94,1.5,second)
      both(s=>{for(const z of [-2.5,-1.5])p.bar('wood','#9b6b43',[s*.62,0,z],[s*.62,4.3,z],.06);p.bar('paint',second,[s*.62,3.75,-2.5],[s*.62,3.75,-1.5],.035);for(let i=0;i<4;i++)p.bar('paint',second,[s*.62,3,-2.4+i*.27],[s*.62,3.75,-2.4+i*.27],.018,5)
        p.box('metalroof',second,[s*.4,4.55,-2],[1.05,.05,1.5],[0,0,-s*.72]);p.bar('steel',silver,[s*.3,0,1.9],[s*.3,.9,1.7],.04)})
      p.box('sand','#dcc59a',[0,.03,3.9],[1.7,.06,1.2])
    }
    const g=new T.Group();g.add(moving(build(draw),draw,.9));return g
  },
  solids:()=>[{x:0,z:.2,w:1.2,d:6,top:4}],closing(){},
  use:{label:'Climb and slide',reach:2.5,run(thing,tools){
    if(thing.userData.busy)return
    along(thing,tools,chute,{push:1.5,most:9,pose:'cheer',seat:.32,hint:'Wheee!',exit:'Skip',back:3.4,high:1.6,finish(){const p=toLand(thing,tools,new T.Vector3(0,0,4.6));tools.hero.go(p.x,p.z)}})
  }}
}
const helter=line(Array.from({length:34},(_,i)=>{const t=i/33,a=t*TAU*2.1+.6,r=mix(2.1,3.5,t**.7);return [Math.sin(a)*r,mix(7.4,1.05,t**.92),Math.cos(a)*r-2.2]}).concat([[4.1,.7,.8],[4.1,.5,3.2],[4.1,.42,4.6]]),false)
const waterSlide={
  name:'water slide',also:['waterslide','flume','water park'],about:'A tower, two and a bit turns of wet slide, and a pool to land in.',options:{color:'#2f9fb0',second:'#f2b52c'},size:[10,10,15],moves:true,
  make({color,second}){
    const g=new T.Group(),draw=p=>{
      flume(p,helter,color,second,.55)
      p.rod('teak','#a8794c',[0,7.2,-2.2],1.75,.12,undefined,1.75,20).rod('paint','#f3efe4',[0,3.6,-2.2],.42,7.2)
      for(let i=0;i<34;i++){const a=i*.42+2.4,y=.21*(i+1);p.box('teak','#a8794c',[Math.sin(a)*.95,y,-2.2+Math.cos(a)*.95],[.5,.06,1.1],[0,a,0]);if(i%2)p.bar('chrome',silver,[Math.sin(a)*1.45,y,-2.2+Math.cos(a)*1.45],[Math.sin(a)*1.45,y+.9,-2.2+Math.cos(a)*1.45],.016,4)}
      for(let i=0;i<12;i++){const a=i/12*TAU;p.box('canvas',i%2?cream:second,[Math.sin(a)*.98,9.55,-2.2+Math.cos(a)*.98],[1,.04,2.1],[.42,a,0])
        if(i%3===0)p.bar('paint','#f3efe4',[Math.sin(a)*1.6,7.2,-2.2+Math.cos(a)*1.6],[Math.sin(a)*1.6,9.4,-2.2+Math.cos(a)*1.6],.045)}
      // Posts hold the slide up from outside.
      for(let i=0;i<9;i++){const q=helter.at((i+.7)/10*helter.long),l=Math.hypot(q.x,q.z+2.2),x=q.x+q.x/l*.75,z=q.z+(q.z+2.2)/l*.75
        p.bar('paint','#f3efe4',[x,0,z],[x,q.y+.4,z],.08).bar('paint','#f3efe4',[x,q.y+.1,z],[q.x,q.y-.03,q.z],.05)}
      // The pool.
      p.lathe('paving','#d9cdb4',[[2.5,0],[2.5,.5],[2.95,.5],[2.95,0]],[2.6,0,5.2],undefined,undefined,36).rod('paint','#5fb7bd',[2.6,.04,5.2],2.5,.08,undefined,2.5,30)
    }
    const pool=pond({round:2.52,depth:.5,floor:'#6fc4c8',splash:{x:1.3,z:-.2,power:1,wide:.7}});pool.position.set(2.6,.36,5.2)
    g.add(moving(build(draw),draw,1.4,60),pool)
    // A skin of running water in the chute.
    const wet=build(p=>flume(p,helter,'#bfe9ee','#bfe9ee',.5));wet.children.forEach((m,i)=>{if(i)m.visible=false;else{m.material=new T.MeshPhysicalMaterial({color:'#bfeaf0',transparent:true,opacity:.34,roughness:.08,depthWrite:false,side:T.DoubleSide});m.scale.set(1,1,1);m.position.y=.02}})
    g.add(wet)
    return g
  },
  solids:()=>[{x:0,z:-2.2,w:3.4,d:3.4,top:7},{x:2.6,z:5.2,w:5.9,d:5.9,top:.6}],
  update(thing,dt,time,clock,tools){
    const u=thing.userData
    u.spray??=trail(thing,'#ffffff',40,.42)
    if((u.next=(u.next??0)-dt)<0){u.next=.09;u.spray.add(3.9+Math.random()*.5,.45,4.7+Math.random()*.4,{size:.16,life:.5,vx:(Math.random()-.5)*1.4,vy:1.5,vz:.8+Math.random(),fall:6})}
    u.spray.tick(dt)
  },
  use:{label:'Go down the water slide',reach:4,run(thing,tools){
    along(thing,tools,helter,{push:2.5,most:11,drag:.2,seat:.34,hint:'Hold on!',exit:'Skip',back:4,high:2,each(you,dt,v,f,session){
      const u=thing.userData;if(Math.random()<.6)u.spray?.add(you.position.x,you.position.y+.1,you.position.z,{size:.16,life:.5,vx:(Math.random()-.5)*2,vy:1.6,vz:(Math.random()-.5)*2,fall:6})
    },finish(done){
      const u=thing.userData
      if(done){for(let i=0;i<30;i++){const a=Math.random()*TAU;u.spray?.add(3.4,.5,5.2,{size:.3,life:.9,vx:Math.cos(a)*3,vy:3+Math.random()*4,vz:Math.sin(a)*3,fall:9})}tools.say('Splash!')}
      const p=toLand(thing,tools,new T.Vector3(2.6,0,9));tools.hero.go(p.x,p.z)
    }})
  }}
}

// Zip line.
const zipWay=(long,high)=>line(Array.from({length:7},(_,i)=>{const t=i/6;return [0,mix(high,1.9,t)-Math.sin(t*Math.PI)*long*.02,-long/2+t*long]}),false)
const zip={
  name:'zip line',also:['zipline','zip wire','flying fox'],about:'Climb the tower and fly down the wire. long and high set the size.',options:{long:34,high:7.5,color:'#e87f3a'},size:[3,10,38],moves:true,
  make({long,high,color}){
    const g=new T.Group(),way=zipWay(long,high+2.1),z0=-long/2,z1=long/2
    const draw=p=>{
      p.least=.9
      both(s=>{
        for(const z of [-1,1])p.bar('bark','#8a6a4c',[s*1.25,0,z0+z-.6],[s*1.05,high+2.7,z0+z-.6],.13)
        p.bar('wood','#9b6b43',[s*1.22,.6,z0-1.6],[s*1.08,high-.4,z0+.4],.06).bar('wood','#9b6b43',[s*1.22,.6,z0+.4],[s*1.08,high-.4,z0-1.6],.06)
        for(const y of [.5,.95])p.bar('rope','#c4ac80',[s*1.08,high+y,z0-1.6],[s*1.08,high+y,z0+.4],.03)
        p.box('metalroof','#2a7f8a',[s*.75,high+3.05,z0-.6],[1.75,.05,2.9],[0,0,-s*.5])
        p.bar('bark','#8a6a4c',[s*.9,0,z1+1],[s*.12,2.9,z1+.6],.12)
      })
      p.box('teak','#a8794c',[0,high,z0-.6],[2.4,.12,2.4]).box('wood','#9b6b43',[0,high+2.35,z0-.6],[2.3,.16,.16])
      ladder(p,0,z0-1.75,high,1.4,'#9b6b43',.36)
      p.tube('steel','#6d7376',Array.from({length:9},(_,i)=>way.at(i/8*way.long)),.03,false,24)
      p.soft('canvas',color,[0,.5,z1+.2],[2.2,.95,.7],.2).box('paint','#f3efe4',[0,.6,z1-.16],[2,.12,.01])
    }
    g.add(moving(build(draw),draw,.9,70))
    const bar=build(p=>{both(s=>p.rod('steel','#8d9497',[0,.04,s*.12],.09,.05,across).bar('rope','#c4ac80',[0,0,0],[s*.32,-.62,0],.02));p.bar('paint',color,[-.42,-.62,0],[.42,-.62,0],.035)})
    way.seat(bar,.6);g.add(bar);Object.assign(g.userData,{way,bar,long})
    return g
  },
  solids:({long})=>[{x:0,z:-long/2-.6,w:2.5,d:2.6,top:9},{x:0,z:long/2+.5,w:2.2,d:1.4,top:1}],closing(){},
  use:{label:'Ride the zip line',reach:3,run(thing,tools){
    const u=thing.userData
    along(thing,tools,u.way,{start:.6,end:u.way.long-1,push:2.5,most:14,drag:.05,seat:-1.6,hint:'Whoosh!',exit:'Let go',back:5,high:1.4,each(you,dt,v){u.way.seat(u.bar,u.way.long*0+0,0);you.rotation.set(0,0,0);you.rotation.x=v*.022
      u.bar.position.copy(you.position);u.bar.position.y+=1.6},
      finish(done){u.way.seat(u.bar,.6);if(done)tools.say('What a ride!');const p=toLand(thing,tools,new T.Vector3(2,0,done?u.long/2:-u.long/2+3));tools.hero.go(p.x,p.z)}})
  }}
}

// The creature cannon. Things it fires come down under a parachute.
const cannon={
  name:'creature cannon',also:['cannon','circus cannon','human cannonball'],about:'Fires creatures across the land. Climb in and it fires you.',options:{color:'#b8322a',power:15},size:[2.4,2.9,4.2],moves:true,
  make({color,power}){
    const thing=new T.Group(),draw=p=>{
      both(s=>{
        p.hoop('wood','#9b6b43',[s*.92,.85,-.35],.74,.09,[0,Math.PI/2,0]).rod('brass',brass,[s*.98,.85,-.35],.16,.2,across)
        for(let i=0;i<10;i++){const a=i/10*TAU;p.bar('wood','#b98a55',[s*.92,.85,-.35],[s*.92,.85+Math.cos(a)*.7,-.35+Math.sin(a)*.7],.045,6)}
        p.side('paint',color,[[-2,.12,.05],[-1.6,.12],[.5,.95],[.4,1.3,.1],[-.6,1.35,.1]],.13,{x:s*.6,soft:.03})
      })
      p.rod('steel','#777d80',[0,.85,-.35],.09,2,across)
    }
    const barrel=build(p=>{
      p.lathe('paint',color,[[.02,-1.25],[.36,-1.18],[.56,-.9],[.58,-.4],[.5,1.4],[.62,1.72],[.62,1.86],[.5,1.88],[.46,1.8],[.44,.6]],[0,0,0],undefined,undefined,28)
      for(const [y,r] of [[-.5,.6],[.35,.565],[1.1,.535]])p.hoop('brass',brass,[0,y,0],r,.045,ahead)
      p.ball('brass',brass,[0,-1.36,0],.16).rod('paint',dark,[0,.7,0],.445,.03)
      for(let i=0;i<5;i++){const a=i/5*TAU;p.box('paint','#f2b52c',[Math.sin(a)*.6,0,Math.cos(a)*.6],[.16,.16,.02],[0,a,Math.PI/4])}
    })
    barrel.position.set(0,1.25,-.2);barrel.rotation.x=.72
    thing.add(moving(build(draw),draw,.6),barrel)
    const chute=build(p=>{for(let i=0;i<8;i++)p.add(new T.SphereGeometry(1.25,5,6,i/8*TAU,TAU/8,0,1.25),'canvas',i%2?cream:bright[i>>1],[0,1.9,0]);for(let i=0;i<8;i++){const a=i/8*TAU;p.bar('rope','#c4ac80',[0,.5,0],[Math.cos(a)*1.18,2.3,Math.sin(a)*1.18],.01,3)}})
    chute.visible=false;thing.add(chute)
    Object.assign(thing.userData,{barrel,chute,power,shots:[],shot:0});return thing
  },
  solids:()=>[{x:0,z:-.3,w:2.2,d:3.4,top:2}],
  update(thing,dt){
    const u=thing.userData
    u.smoke??=trail(thing,'#efe9dd',46,.5)
    u.smoke.tick(dt)
    u.barrel.position.z+=(-.2-u.barrel.position.z)*Math.min(1,dt*4)
    for(const s of [...u.shots]){
      s.t+=dt;flight(u,s,dt)
      if(s.t>s.stay){gone(s.body);if(s.sail)s.sail.removeFromParent();u.shots.splice(u.shots.indexOf(s),1)}
    }
  },
  use:[{label:'Climb in',reach:1.5,at:[1.9,.5],run(thing,tools){
    const u=thing.userData,you=cat('cheer',.9),s={t:0,body:you,p:new T.Vector3(0,3,1.3),v:new T.Vector3(),land:false},p=new T.Vector3(),look=new T.Vector3()
    thing.add(you)
    let fired=false,quick=true
    ride(tools,{hint:'Arrows to steer once the parachute opens',exit:'Skip',
      left(){
        u.chute.visible=false;gone(you)
        const q=toLand(thing,tools,p.set(fired?s.p.x:2.2,0,fired?s.p.z:0));tools.hero.go(q.x,q.z)
      },
      frame(camera,dt,input,session){
        const t=session.time
        session.big(t<2.2?String(3-Math.floor(t/.74)):t<3.2?'Boom!':'')
        if(!fired){you.position.set(0,2.35,.75);you.scale.setScalar(.8);if(t>=2.2){fired=true;bang(u);s.v.set(0,u.power*.95,u.power*.72);you.scale.setScalar(1)}}
        else{
          if(s.v.y<-1.5&&!s.open){s.open=true;u.chute.visible=true}
          if(s.open){s.v.y+=(-2.6-s.v.y)*ease(dt,3);s.v.x+=(input.x*-4-s.v.x)*ease(dt,1.6);s.v.z+=(2.6+input.y*3-s.v.z)*ease(dt,1.2)}else{s.v.y-=9.8*dt;you.rotation.x+=dt*5}
          if(s.open)you.rotation.x+=(0-Math.sin(you.rotation.x))*ease(dt,6)
          s.p.addScaledVector(s.v,dt);you.position.copy(s.p);u.chute.position.copy(s.p)
          if(s.p.y<=0){tools.say('Perfect landing!');return session.end()}
        }
        toLand(thing,tools,look.copy(you.position));toLand(thing,tools,p.copy(you.position).add(new T.Vector3(fired?1.6:4.6,fired?2.4:1.6,fired?-7:3.2)))
        if(quick){camera.position.copy(p);quick=false}else camera.position.lerp(p,ease(dt,4))
        camera.position.y=Math.max(1,camera.position.y);camera.lookAt(look.x,look.y+.5,look.z)
      }})
  }},{label:'Fire!',reach:1.5,at:[-1.9,.5],run(thing,tools){
    const u=thing.userData
    if(u.shots.length>5)return
    const body=riders([{at:[0,0,0],size:.86,pose:'cheer',look:u.shot++*5+1}]),a=(Math.random()-.5)*.5
    thing.add(body);bang(u)
    const k=u.power*(.85+Math.random()*.3)
    u.shots.push({t:0,stay:13,body,p:new T.Vector3(0,2.5,1),v:new T.Vector3(Math.sin(a)*k*.75,k*.85,Math.cos(a)*k*.75)})
  }}]
}
function bang(u){
  u.barrel.position.z=-.75
  for(let i=0;i<16;i++)u.smoke?.add((Math.random()-.5)*.6,2.7,1.2,{size:.4+Math.random()*.4,life:1.2+Math.random()*.6,vx:(Math.random()-.5)*2,vy:2+Math.random()*2.4,vz:2+Math.random()*3})
}
// Tumbles, bounces, then sits up, waves and pops away.
function flight(u,s,dt){
  if(!s.down){
    s.v.y-=9.8*dt;s.p.addScaledVector(s.v,dt);s.body.rotation.x+=dt*s.v.z*.6
    if(s.p.y<.1){
      s.p.y=.1
      if(s.v.y<-3){s.v.multiplyScalar(.52);s.v.y*=-1;for(let i=0;i<4;i++)u.smoke?.add(s.p.x,.2,s.p.z,{size:.3,life:.7,vx:Math.random()*2-1,vy:.8,vz:Math.random()*2-1})}
      else{s.down=true;s.body.rotation.x=0;s.since=s.t}
    }
  }else{
    const k=s.t-s.since;s.p.y=Math.abs(Math.sin(k*5))*.35;s.body.rotation.y=Math.PI+Math.sin(k*2)*.5
    if(s.stay-s.t<.35)s.body.scale.setScalar(Math.max(.01,(s.stay-s.t)/.35))
  }
  s.body.position.copy(s.p)
}
export const rides=[coaster,ferris,carousel,slide,waterSlide,zip,cannon].map(b=>({group:'fun',...b}))
