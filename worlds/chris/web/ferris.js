import * as T from './vendor/three.js'
import {seats,model} from './duffy.js'
import {gather} from './gather.js'
import {rideGuests} from './street-life.js'

const white='#eee9dc',brass='#d0a04a',deck=2.124
const TAU=Math.PI*2,position=new T.Vector3()

function cabins(wheel,radius,harbor){
  const guests=rideGuests(harbor?'baywheel':'cabin',32)
  const scale=harbor?3.241/2.006:1
  const centers=Array.from({length:16},()=>new T.Vector3())
  for(const [i,p] of guests.entries()){
    p.stature*=scale*(radius>8?.533:.457)
    p.x*=.809
    p.pose='sit'
    p.basis=wheel.matrixWorld
  }
  wheel.userData.passengers=(extras,party)=>{
    wheel.updateWorldMatrix(true,false)
    for(const [i,p] of guests.entries()){
      if(i%7===5)continue
      position.copy(centers[i>>1])
      position.x+=p.x;position.y-=radius>8?1.63:1.511;position.z-=.139
      position.applyMatrix4(wheel.matrixWorld)
      let occupant=p
      if(party&&i<2){
        if(i===0&&party.mode===1)continue
        const replacement=i===0?party.robin:party.guest
        if(replacement){
          occupant=replacement
          occupant.basis=p.basis
        }
      }
      extras.show(occupant,position.x,position.y,position.z,0)
    }
  }
  return centers
}

const colors={
  pier:['#a9402f','#e8e4da',['#b8402f','#2d7f7d','#d08f2c','#2a6580']],
  bay:['#a9402f','#e8e4da',['#b8402f','#2d7f7d','#d08f2c','#2f5f86']],
  park:['#d08a30','#dfe3e2',['#b8453a','#2a7382','#d8992f','#8f4a78']],
  strip:['!#ff4183','#4b3d68',['#4d3678','#255f78','#7a3560','#285a78']]
}
export function wheel(style){
  const park=style==='park',harbor=style==='bay',neon=style==='strip'
  const radius=park?10.56:7.491
  const [rim,steel,palette]=colors[style]
  // Painted steel: two trussed rims, cable spokes in tension and a turned hub.
  const frame=model((p,b)=>{
    for(const s of [-1,1]){
      for(const [k,c,fat] of [[1,rim,.733],[.915,neon?'!#84f8fc':steel,.733],[.32,steel,1.1]]){
        const d=radius*2.08*k
        p('hoop',c,0,0,s*.884,d,d,d*fat)
      }
    }
    for(let i=0;i<32;i++){
      const a=i*TAU/32,x=Math.sin(a)*radius,y=Math.cos(a)*radius
      if(i%2===0){
        for(const side of [-1,1]){
          const t=a+side*TAU/32
          // Every arm is a pair of slim tubes with lacing between them.
          b(steel,[x*.09,y*.09,.62*side],[x,y,.847*side],.085)
          for(const u of [-1,1])b(steel,[x,y,.89*side],[Math.sin(a+u*TAU/32)*radius*.95,Math.cos(a+u*TAU/32)*radius*.95,.89*side],.055)
          b('#a9b1b4',[Math.sin(t)*.9,Math.cos(t)*.9,side*.8],[Math.sin(t)*radius*.94,Math.cos(t)*radius*.94,side*.88],.026)
        }
        b(steel,[x,y,-1.08],[x,y,deck-.902],.11)
        b('#a9b1b4',[x*.94,y*.94,-.88],[x,y,.88],.045)
      }
      p('ball',i%2?'!#ffe6a1':'!#fff3cc',x,y,.96,.17,.17,.13)
      if(i%2===0)for(const k of [.72,.46])p('ball','!#ffdd92',x*k,y*k,.86,.11,.11,.11)
      if(park&&i%2===0)p('cone',i%4?brass:'#c96a2e',x*.274,y*.274,1.164,1.045,i%4?2.431:3.332,.3,0,0,-a)
    }
    p('cyl',neon?steel:rim,0,0,0,2.1,2.336,2.1,Math.PI/2)
    for(const s of [-1,1]){
      p('cyl:steel','#b8bec4',0,0,s*1.19,1.5,.1,1.5,Math.PI/2);p('cyl:steel','#8d969b',0,0,s*1.32,.62,.3,.62,Math.PI/2)
      for(let j=0;j<8;j++)p('cyl:steel','#767f84',.56*Math.sin(j*TAU/8),.56*Math.cos(j*TAU/8),s*1.26,.12,.08,.12,Math.PI/2)
    }
    p('ring',neon?'!#722ad1':'!#ffe9b0',0,0,1.24,2.1,2.1,1.6)
  })
  // Rotate the spokes, but let gravity keep each cabin upright. Update
  // only the translation in the instance buffer, sharing the seats and glass.
  const roof=park?.62:.46,top=seats.cabin.top
  const cars=model(p=>{
    for(let i=0;i<16;i++){
      const color=palette[i%4]
      // An open gondola: ribbed steel tub, wooden bench, canvas lid.
      p('box',color,0,-1.42,.02,1.72,.5,1.5);p('box',color,0,-1.05,.77,1.76,.36,.05)
      for(const s of [-1,1]){
        p('box',color,s*.87,-1.05,.02,.05,.36,1.55)
        p('box',white,s*.88,-.85,.02,.07,.06,1.62)
      }
      p('box',white,0,-.85,.79,1.8,.06,.07);p('box',white,0,-1.3,.79,1.7,.05,.03)
      p('box:steel','#8d969b',0,-1.7,.02,1.5,.08,1.2)
      p('box:wood','#9a6a40',0,top-.03,-.2,1.62,.07,.66);p('box:wood','#9a6a40',0,top+.33,-.6,1.62,.5,.06,-.12)
      p('cone:canvas',i%2?'#efe5cf':color,0,roof+.17,0,2.5,.42,2.4)
      p('box',white,0,roof-.04,.84,1.78,.05,.05);p('box',white,0,roof-.04,-.84,1.78,.05,.05)
      if(neon)p('box','!#83eaff',0,.339,.941,1.821,.07,.042)
      for(const s of [-1,1])for(const z of [-.76,.77])p('cyl:chrome','#dfe4e6',s*.84,(roof-.85)*.5,z,.05,roof+.85,.05)
      p('box:steel','#8d969b',0,roof*.5,-.93,.1,roof+.134,.1)
    }
  })
  const wheel=new T.Group()
  // Mount the gondolas on the front of the rotating frame. The outer
  // hoop would otherwise pass directly through riders at head height.
  cars.position.z=deck
  wheel.add(gather(frame),cars)
  const cabinsAt=cabins(wheel,radius,harbor)
  wheel.userData.cabin=()=>cabinsAt[0].clone()
  wheel.traverse(m=>m.castShadow=false)
  for(const m of cars.children){
    m.frustumCulled=false
    m.instanceMatrix.setUsage(T.DynamicDrawUsage)
    m.userData.rest=m.instanceMatrix.array.slice()
  }
  wheel.userData.turn=angle=>{
    frame.rotation.z=angle
    for(let i=0;i<16;i++){
      const a=angle+i*TAU/16,x=Math.sin(a)*radius,y=-Math.cos(a)*radius
      cabinsAt[i].set(x,y,cars.position.z)
      for(const m of cars.children){
        const n=m.count/16
        for(let j=0;j<n;j++){
          const at=(n*i+j)*16+12
          m.instanceMatrix.array[at]=m.userData.rest[at]+x
          m.instanceMatrix.array[at+1]=m.userData.rest[at+1]+y
        }
      }
    }
    for(const m of cars.children)m.instanceMatrix.needsUpdate=true
  }
  wheel.userData.turn(0)
  return wheel
}
