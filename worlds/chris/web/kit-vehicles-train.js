// The little steam train and its track. The track is any list of [x, z]
// points, or an oval of width by depth.
import * as T from './vendor/three.js'
import {TAU,build,moving,riders,me,line,wheels,pile,dyed} from './kit-vehicles-parts.js'
import {ride,chase,trail} from './kit-vehicles-drive.js'

const dark='#17191b',brass='#d9a441',silver='#d9dde0'
const across=[0,0,Math.PI/2],ahead=[Math.PI/2,0,0]
const both=f=>{f(-1);f(1)}
export const oval2=(w,d)=>Array.from({length:16},(_,i)=>{
  const a=i/16*TAU,c=Math.cos(a),s=Math.sin(a)
  return [Math.sign(c)*Math.abs(c)**.72*w/2,Math.sign(s)*Math.abs(s)**.72*d/2]
})
// Rails and ties laid along a line().
export function rails(p,way,{gauge=.6,tie=.8,color='#8d9497',wood='#6f5138',r=.035,lift=.14,bed=true}={}){
  const a=new T.Vector3(),z=new T.Vector3(),n=Math.round(way.long/1.1),left=[],right=[]
  for(let i=0;i<n;i++){
    way.at(i/n*way.long,a);way.along(i/n*way.long,z)
    const k=gauge/Math.hypot(z.x,z.z)
    left.push([a.x-z.z*k,a.y+lift,a.z+z.x*k]);right.push([a.x+z.z*k,a.y+lift,a.z-z.x*k])
  }
  p.tube('steel',color,left,r,way.closed,n*2).tube('steel',color,right,r,way.closed,n*2)
  const m=Math.round(way.long/tie)
  if(p.fine)for(let i=0;i<m;i++){
    way.at(i/m*way.long,a);way.along(i/m*way.long,z)
    p.box('wood',i%3?wood:'#7d5e42',[a.x,a.y+lift-.09,a.z],[gauge*3.1,.09,.22],[0,Math.atan2(z.x,z.z),0])
  }
  if(!bed)return
  // A low bank of gravel under it all.
  const at=[],index=[],up=[]
  for(let i=0;i<=n;i++){
    way.at(i/n*way.long,a);way.along(i/n*way.long,z)
    for(const [s,y] of [[-1.35,.0],[-1,.05],[1,.05],[1.35,.0]]){at.push(a.x-z.z*s,a.y+y,a.z+z.x*s);up.push(0,1,0)}
    if(i<n)for(let k=0;k<3;k++){const q=i*4+k;index.push(q,q+1,q+4,q+1,q+5,q+4)}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setAttribute('normal',new T.Float32BufferAttribute(up,3));g.setIndex(index)
  p.add(g,'gravel','#a39a8b')
}

function locomotive(p,{color,trim}){
  p.soft('paint',dark,[0,.5,0],[1.1,.16,3.1],.04)
  p.rod('paint',color,[0,1.12,.42],.5,1.9,ahead).rod('paint',dark,[0,1.12,1.48],.51,.26,ahead).rod('paint','#2a2d30',[0,1.12,1.63],.4,.05,ahead)
  for(const z of [-.1,.4,.9,1.34])p.hoop('brass',brass,[0,1.12,z],.505,.022)
  p.lathe('paint',dark,[[.14,1.55],[.13,1.98],[.24,2.3],[.27,2.32],[.24,2.36]],[0,0,1.22]).hoop('brass',brass,[0,2.32,1.22],.26,.025,ahead)
  p.lathe('brass',brass,[[.2,1.56],[.2,1.74],[.14,1.86],[.01,1.9]],[0,0,.5]).lathe('brass',brass,[[.13,1.58],[.12,1.7],[.03,1.8],[.01,1.86]],[0,0,.02])
  p.rod('brass',brass,[0,1.78,1.52],.15,.16,ahead).ball('lamp','#fff1cf',[0,1.78,1.6],.12,[1,1,.5])
  // The cab.
  both(s=>{
    p.side('paint',color,[[-1.5,.55],[-.55,.55],[-.55,1.35],[-.62,1.36],[-.62,1.95],[-1.4,1.95],[-1.4,1.36],[-1.5,1.35]].slice(0,3).concat([[-1.5,1.35]]),.07,{x:s*.56,soft:.02})
    for(const z of [-.58,-1.46])p.bar('paint',color,[s*.56,1.3,z],[s*.56,2.14,z],.035)
    p.box('brass',brass,[s*.605,.72,-1],[.01,.03,.8]).box('brass',brass,[s*.605,1.24,-1],[.01,.03,.8])
    // Coupling rods over the wheels, and a cylinder at the front.
    p.rod('paint',color,[s*.62,.5,1.2],.17,.5,ahead).bar('steel',silver,[s*.74,.42,-.75],[s*.74,.42,.72],.035).bar('steel',silver,[s*.74,.42,.4],[s*.7,.5,1.2],.028)
    p.bar('brass',brass,[s*.5,1.42,-.5],[s*.5,1.42,1.4],.018)
  })
  p.side('paint',trim,[[-1.72,2.1],[-.34,2.1],[-.4,2.2,.05],[-1,2.3,.3],[-1.66,2.2,.05]],1.36,{soft:.03}).box('paint',color,[0,1.35,-.56],[1.05,1.5,.06])
  for(const s of [-1,1])p.rod('glass','#6d8f9b',[s*.3,1.82,-.52],.14,.03,ahead)
  p.soft('paint','#a8322a',[0,.55,1.86],[1.3,.2,.1],.03);both(s=>p.rod('steel',silver,[s*.4,.55,1.96],.1,.14,ahead))
  for(let i=-3;i<4;i++)p.bar('paint','#a8322a',[i*.17,.46,1.86],[i*.09,.16,2.14],.03,5)
}
function coach(p,{second},i){
  const c=second[i%second.length]
  p.soft('paint',dark,[0,.48,0],[1.1,.14,3],.04).box('teak','#a8794c',[0,.57,0],[1.2,.05,3])
  both(s=>{
    p.soft('paint',c,[s*.62,.84,0],[.07,.52,3],.03).box('brass',brass,[s*.66,.9,0],[.01,.03,2.8])
    for(const z of [-1.44,-.48,.48,1.44])p.bar('varnish','#8a4422',[s*.6,1.1,z],[s*.6,2.16,z],.032)
    p.bar('brass',brass,[s*.62,1.14,-1.48],[s*.62,1.14,1.48],.02)
    p.soft('paint',c,[0,.84,s*1.48],[1.26,.52,.06],.03)
  })
  for(const z of [-.96,0,.96])p.soft('wood','#b98a55',[0,.82,z-.05],[1.1,.07,.42],.02).soft('wood','#b98a55',[0,1.08,z-.28],[1.1,.44,.06],.02,[-.1,0,0])
  p.side('canvas','#f3ead3',[[-1.62,2.14],[1.62,2.14],[1.62,2.2],[-1.62,2.2]],1.42,{soft:.02,bend:v=>{v.y+=.16*(1-v.x*v.x*2)}}).bar('steel','#777d80',[0,.45,-1.5],[0,.45,-1.95],.04)
}

export const train={
  name:'train',also:['railway','steam train','train track','railroad'],group:'vehicles',
  about:'A steam train that puffs round its own track with creatures aboard. Climb on for a ride.',
  options:{color:'#1f6b52',trim:'#2a2d30',second:['#b8402f','#2a6580','#d08f2c'],coaches:3,width:26,depth:16,points:null,speed:3.4},size:[27,2.4,17],moves:true,
  make({color,trim,second,coaches,width,depth,points,speed}){
    const thing=new T.Group(),way=line(points?.length>2?points:oval2(width,depth)),track=build(p=>rails(p,way))
    second=[second].flat()
    thing.add(track)
    const cars=[]
    for(let i=0;i<=Math.min(8,coaches);i++){
      const draw=p=>i?coach(p,{second},i-1):locomotive(p,{color,trim}),near=build(draw)
      const turn=wheels(i?[[-.6,.32,-.95],[.6,.32,-.95],[-.6,.32,.95],[.6,.32,.95]]:[[-.62,.42,-.75],[.62,.42,-.75],[-.62,.42,0],[.62,.42,0],[-.62,.42,.72],[.62,.42,.72]],i?.3:.4,.12,{color:i?'#8d9497':'#b8402f',sides:18})
      near.add(turn)
      if(i)near.add(riders([-.96,0,.96].flatMap((z,k)=>[-.3,.3].map((x,n)=>({at:[x,.9,z],size:.7,look:i*5+k*3+n*2,pose:(i+k+n)%4?'sit':'cheer'}))).filter((_,k)=>i>1||k!==4)))
      else near.add(riders([{at:[0,.72,-1],size:.86,pose:'stand',shape:'bear',color:'cobalt',hat:'beret'}]))
      const lod=moving(near,draw,.8);lod.turn=turn;cars.push(lod);thing.add(lod)
    }
    Object.assign(thing.userData,{way,cars,at:0,speed,going:speed,puff:0})
    return thing
  },
  solids:()=>[],
  update(thing,dt,time,clock,tools){
    const u=thing.userData
    // Pulls into the station at the south side now and then.
    u.going+=((u.ask??u.speed)-u.going)*Math.min(1,dt*.7)
    u.at=(u.at+u.going*dt)%u.way.long
    u.cars.forEach((c,i)=>{u.way.seat(c,u.at-(i?3.75+(i-1)*3.35:0));c.position.y+=.02;c.turn.roll(u.going*dt)})
    u.steam??=trail(thing,'#f4f1ea',34,.34)
    if((u.puff-=dt*Math.max(.4,Math.abs(u.going)))<0){
      u.puff=1.5
      const q=new T.Vector3(0,2.4,1.22).applyQuaternion(u.cars[0].quaternion).add(u.cars[0].position)
      u.steam.add(q.x,q.y,q.z,{size:.42,life:1.9,vy:1.1,vx:Math.sin(time)*.2})
    }
    u.steam.tick(dt)
  },
  use:{label:'Ride the train',reach:3.5,run(thing,tools){
    const u=thing.userData,car=u.cars[Math.min(1,u.cars.length-1)],you=riders([{at:[-.3,.9,.0],size:.8,pose:'cheer',...me()}])
    const cam=chase(8,7.5,3),p=new T.Vector3(),f=new T.Vector3()
    car.children[0].add(you);u.riding=true
    ride(tools,{hint:'You are aboard! Up goes faster, down slows the train. E to get off',exit:'Get off',
      left(){
        you.removeFromParent();you.geometry.dispose();u.ask=undefined;u.riding=false
        car.localToWorld(p.set(2.4,0,0));tools.scene.worldToLocal(p);tools.hero.go(p.x,p.z)
      },
      frame(camera,dt,input){
        u.ask=u.speed*(input.y>0?2.6:input.y<0?.15:1)
        car.getWorldPosition(p);tools.scene.worldToLocal(p)
        f.set(0,0,1).applyQuaternion(car.quaternion).applyQuaternion(thing.quaternion)
        cam(camera,dt,p,Math.atan2(f.x,f.z),u.going,1)
      }})
  }}
}
