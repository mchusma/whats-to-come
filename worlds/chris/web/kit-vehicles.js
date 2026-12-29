// Vehicles you can get into. See kit-vehicles-drive.js for the steering.
import * as T from './vendor/three.js'
import {build,moving,wheels,riders,TAU} from './kit-vehicles-parts.js'
import {drive,ride,trail} from './kit-vehicles-drive.js'
import {road} from './kit-vehicles-road.js'
import {water,sky} from './kit-vehicles-air.js'
import {train} from './kit-vehicles-train.js'

// draw: the body. turn: [places, radius, width, look] for the wheels. spin: parts of their own.
// how: what drive() needs. size also makes the box you walk around.
function vehicle({name,also,about,options,size,draw,turn,add,how,label='Drive',run,rest,...more}){
  return {name,also,group:'vehicles',about,options,size,moves:true,...more,
    make(o,tools){
      const thing=new T.Group(),near=build(p=>draw(p,o))
      if(turn){thing.userData.wheels=wheels(...turn(o));near.add(thing.userData.wheels)}
      thing.userData.seat=near;add?.(near,o,thing)
      thing.userData.body=moving(near,draw?p=>{draw(p,o);if(turn){const [at,r,w]=turn(o);for(const q of at)p.rod('paint','#1b1c1e',q,r,w,[0,0,Math.PI/2])}}:()=>{})
      thing.add(thing.userData.body)
      thing.userData.look=o
      return thing
    },
    solids:o=>more.solids?more.solids(o):[{x:0,z:0,w:size[0]*.92,d:size[2]*.96,top:size[1]}],
    use:[{label,reach:3,run:run??((thing,tools)=>drive(thing,tools,{long:size[2],move:rollers,...how(thing.userData.look,thing)}))}]}
}
// Wheels roll, and the front ones steer.
function rollers(thing,dt,s){thing.userData.wheels?.roll(s.speed*dt,s.over?0:-s.steer*.45)}
const four=(x,y,z0,z1,r,w,look)=>()=>[[[-x,y,z0],[x,y,z0],[-x,y,z1],[x,y,z1]],r,w,{steers:[2,3],...look}]

const vehicles=[
  {name:'car',also:['convertible','sedan','sports car','automobile'],about:'An open-top car to drive. roof: true closes it.',options:{color:'#c8392f',trim:'#c79a68',roof:false},size:[2.1,1.6,4.7],
    draw:road.sedan,turn:four(.8,.36,-1.38,1.42,.37,.24),how:o=>({top:17,turn:1.35,seat:o.roof?false:[.43,.66,-.38],size:.8,back:6.6,high:2.9,hop:.9})},
  {name:'pickup',also:['truck','pickup truck','ute'],about:'A pickup with a load in the back: crates, surfboards or nothing.',options:{color:'#3f8f8a',load:'crates'},size:[2.2,2,5.3],
    draw:road.pickup,turn:four(.82,.42,-1.55,1.62,.43,.28),how:()=>({top:15,turn:1.25,seat:false,back:7.4,high:3.4})},
  {name:'race car',also:['racing car','formula car','racer','f1'],about:'A very fast open-wheeled racer.',options:{color:'#1f5fbf',trim:'#f2b52c',number:3},size:[2,1.3,5.1],
    draw:road.racer,turn:four(.86,.4,-1.6,1.55,.4,.36,{color:'#3a3d40'}),how:()=>({top:28,turn:1.2,grip:1.1,seat:[0,.42,-.3],size:.72,back:6.6,high:2.4,hop:.5,lean:.02})},
  {name:'go kart',also:['kart','gokart'],about:'A buzzing little kart that turns on a coin.',options:{color:'#e2532b'},size:[1.5,1,2.3],
    draw:road.kart,turn:four(.58,.17,-.62,.62,.17,.2),how:()=>({top:15,turn:2.3,grip:2.2,seat:[0,.4,-.32],size:.86,back:5,high:2.2,hop:1,lean:.05})},
  {name:'monster truck',also:['big truck','bigfoot'],about:'Enormous wheels. Space makes it leap.',options:{color:'#6a35a8',flames:true},size:[2.9,3.3,5.3],
    draw:road.monster,turn:four(1.12,.86,-1.55,1.62,.86,.72,{knobbly:true,color:'#e9b52f'}),how:()=>({top:16,turn:1.4,seat:false,hop:4.2,back:9,high:4.2,lean:.09})},
  {name:'bus',also:['double decker','school bus','coach'],about:'An open-top double decker full of creatures.',options:{color:'#c8392f',riders:7},size:[2.7,3.9,8.4],
    draw:road.bus,turn:four(.95,.48,-2.5,2.5,.49,.32),
    add(near,o){const n=Math.min(12,Math.max(0,o.riders|0));if(n)near.add(riders(Array.from({length:n},(_,i)=>({at:[(i*5%12)%2?.56:-.56,3,-3.2+((i*5%12)>>1)*1.12],size:.84,look:i*5+1,pose:i%3?'sit':'cheer'}))))},
    how:()=>({top:12,turn:.95,grip:.8,seat:[.56,3.02,3.0],size:.9,back:11,high:5.6,hop:.5})},
  {name:'fire engine',also:['fire truck','firetruck'],about:'Ladder, lights and a hose. Hold Space to spray water.',options:{color:'#c4271f'},size:[2.8,3.4,8.1],
    draw:road.engine,turn:four(.96,.54,-2.3,2.35,.54,.34),
    how:()=>({top:15,turn:1.05,grip:.9,seat:false,back:10.5,high:5,smoke:'#bfe3f2',hint:'Arrows to drive. Hold Space to spray the hose. E to get out',up:'Spray',space(s,dt,mist,input,p){
      if(!input.up)return
      for(let i=0;i<2;i++){
        const a=s.turn+(Math.random()-.5)*.09,v=17+Math.random()*3
        mist.add(p.x+Math.sin(a)*3.9,s.y+3,p.z+Math.cos(a)*3.9,{size:.24,life:1.25,vx:Math.sin(a)*v,vy:4.5,vz:Math.cos(a)*v,fall:12})
      }
    }})},
  {name:'bicycle',also:['bike','push bike'],about:'A town bike with a wicker basket.',options:{color:'#2f8f86'},size:[.7,1.3,1.9],
    draw:road.bicycle,turn:()=>[[[0,.36,-.62],[0,.36,.62]],.36,.045,{thin:true,steers:[1]}],how:()=>({top:9,turn:2,grip:1.6,seat:[0,1.04,-.3],size:.7,pose:'pedal',back:4.8,high:2.4,hop:.8,lean:-.32})},
  {name:'scooter',also:['moped','vespa','motor scooter'],about:'A round little motor scooter.',options:{color:'#7fbfae'},size:[.9,1.6,2.1],
    draw:road.scooter,turn:()=>[[[0,.25,-.7],[0,.25,.86]],.25,.12,{steers:[1]}],how:()=>({top:12,turn:2,grip:1.8,seat:[0,1,-.4],size:.86,back:4.9,high:2.4,hop:.8,lean:-.34})},
  {name:'sailboat',also:['sailing boat','yacht','dinghy'],about:'Sail it round the bay. On land it slides into the sea when you board.',options:{color:'#2a5c7d',sail:'#f6efdf',stripe:'#d9532f'},size:[2.2,6.9,5.7],label:'Sail',
    draw:water.sailboat,
    add(near,o,thing){
      const boom=build(p=>water.mainsail(p,o));boom.position.set(0,0,.55);near.add(boom,build(p=>water.jib(p,o)));thing.userData.boom=boom
    },
    how:()=>({kind:'boat',top:9,turn:.85,grip:.5,seat:[.6,.8,-1.7],size:.86,back:10,high:4.6,move(thing,dt,s){
      const b=thing.userData.boom,want=s.over?0:(s.steer||.4)*.55;b.rotation.y+=(want-b.rotation.y)*Math.min(1,dt*2)||0
    }})},
  {name:'speedboat',also:['motorboat','motor boat','boat','ski boat'],about:'Varnished decks and a big engine.',options:{color:'#f3efe4',trim:'#94502a'},size:[2.2,1.6,5.8],
    draw:water.speedboat,how:()=>({kind:'boat',top:20,turn:1.3,grip:.9,seat:[.42,.6,-.1],size:.84,back:8,high:3.2})},
  {name:'hot air balloon',also:['balloon ride','balloon'],about:'Floats up over the whole island. Space lights the burner.',options:{color:'#d9482f',second:'#f2b52c',third:'#2a7f8a'},size:[7.2,12.2,7.2],label:'Fly the balloon',
    draw:sky.balloon,solids:()=>[{x:0,z:0,w:1.7,d:1.7,top:1.3}],
    add(near,o,thing){
      const f=build(p=>p.lathe('glow','#ffb02e',[[.02,0],[.16,.3],[.12,.8],[.01,1.5]]).lathe('glow','#fff3c0',[[.02,0],[.08,.25],[.01,.8]]));f.position.y=2.75;f.visible=false;near.add(f);thing.userData.fire=f
    },
    how:()=>({kind:'air',top:6,turn:.8,grip:.5,climb:4,seat:[0,.42,0],size:.9,pose:'stand',back:13,high:4.6,lean:0,up:'Burner',down:'Sink',hint:'Hold Space to rise. Arrows to drift about. Shift sinks, E lands',move(thing,dt,s){
      const f=thing.userData.fire;f.visible=!s.over&&(s.rise>.5);f.scale.y=.8+Math.random()*.5
    }})},
  {name:'small plane',also:['plane','airplane','aeroplane','bush plane'],about:'Speed up, then hold Space to take off.',options:{color:'#f3efe4',trim:'#d5402f'},size:[10.4,2.6,6],label:'Fly',
    draw:sky.plane,turn:()=>[[[-1.04,.36,.86],[1.04,.36,.86],[0,.55,-3.32]],.36,.2],solids:()=>[{x:0,z:-.4,w:1.6,d:5.6,top:2}],
    add(near,o,thing){const a=build(p=>sky.propeller(p,o));a.position.set(0,1.14,2.16);near.add(a);thing.userData.prop=a},
    how:()=>({kind:'air',wing:true,top:26,turn:.95,grip:.7,climb:8,seat:false,back:10,high:3.4,hint:'Up to speed up, then hold Space to take off. Shift goes down, E lands',move(thing,dt,s){
      rollers(thing,s.y>.2?0:dt,s);thing.userData.prop.rotation.z+=dt*(s.over?0:22+Math.abs(s.speed))
    }})},
  {name:'helicopter',also:['chopper'],about:'Goes straight up and hovers anywhere.',options:{color:'#e9a62c',trim:'#23424f'},size:[2.4,2.8,6.6],label:'Fly',
    draw:sky.helicopter,
    add(near,o,thing){
      const a=build(p=>sky.rotor(p,o)),b=build(p=>sky.tail(p,o));a.position.set(0,2.66,-.25);b.position.set(.14,1.78,-4.42);near.add(a,b);Object.assign(thing.userData,{prop:a,tail:b,whirl:0})
    },
    how:()=>({kind:'air',top:18,turn:1.5,grip:.8,climb:7,seat:false,back:10,high:3.8,move(thing,dt,s){
      const u=thing.userData;u.whirl+=((s.over?0:26)-u.whirl)*Math.min(1,dt*1.4);u.prop.rotation.y+=u.whirl*dt;u.tail.rotation.x+=u.whirl*dt*1.6
    }})},
  {name:'rocket',also:['spaceship','space rocket','rocket ship'],about:'Three, two, one. Goes up past the clouds and comes back down on its pad.',options:{color:'#d5402f',trim:'#2a6f94'},size:[5.2,8.4,5.2],label:'Blast off',
    draw:sky.rocket,solids:()=>[{x:0,z:0,w:2.6,d:2.6,top:8}],
    add(near,o,thing){
      const f=build(p=>p.lathe('glow','#ff9a26',[[.02,0],[.62,-.5],[.5,-1.6],[.02,-3.6]]).lathe('glow','#fff4c4',[[.02,0],[.36,-.4],[.02,-1.9]]));f.position.y=.7;f.visible=false;near.add(f);thing.userData.fire=f
    },run:launch},
  {name:'submarine',also:['sub','yellow submarine'],about:'Brass portholes and a periscope. Shift dives, Space comes up.',options:{color:'#e9ab1d',trim:'#b8402f'},size:[2.6,2.8,6.2],label:'Dive',
    draw:water.submarine,add(near,o,thing){const a=build(p=>water.screw(p,o));a.position.set(0,.1,-3.26);near.add(a);thing.userData.prop=a},
    how:()=>({kind:'boat',deep:1.7,top:9,turn:.9,grip:.6,seat:false,back:10,high:4,up:'Rise',down:'Dive',hint:'Arrows to steer. Shift dives, Space comes up. E to get out',move(thing,dt,s){thing.userData.prop.rotation.z+=dt*(2+Math.abs(s.speed)*2)}})}
]

// The rocket flies itself. You can lean it a little on the way.
function launch(thing,tools){
  const u=thing.userData,p=thing.position,home=p.clone(),fire=u.fire,smoke=trail(tools.scene,'#e9e4da',110,.5),look=new T.Vector3(),at=new T.Vector3(),top=165
  if(u.away)return
  u.away=true
  let side=0,ahead=0,puffed=0,quick=true
  ride(tools,{exit:'Get out',hint:'Hold on tight',
    left(){p.copy(home);u.body.rotation.set(0,0,0);fire.visible=false;smoke.done();u.away=false;tools.hero.go(home.x+3.4*Math.cos(thing.rotation.y),home.z-3.4*Math.sin(thing.rotation.y))},
    frame(camera,dt,input,session){
      const t=session.time,go=t-3.4,up=7.2,rest=4.2,down=8
      session.big(t<3?String(3-Math.floor(t)):t<4.4?'Blast off!':go>up+1&&go<up+rest?'You are in space!':'')
      const k=go<0?0:go<up?(go/up)**2*(go/up*.4+.6):go<up+rest?1:Math.max(0,1-(go-up-rest)/down)
      const soft=go>up+rest?k*k*(3-2*k)*.55+k*k*.45:k
      side+=(input.x*7-side)*Math.min(1,dt);ahead+=(input.y*7-ahead)*Math.min(1,dt)
      const shake=t>1.5&&go<2?.035:0
      p.set(home.x+side*k+(Math.random()-.5)*shake,home.y+soft*top,home.z-ahead*k+(Math.random()-.5)*shake)
      u.body.rotation.set(-ahead*.012*k,0,-side*.012*k)
      const lit=t>2.4&&(go<up||go>up+rest+1.6)
      fire.visible=lit;fire.scale.set(1,.7+Math.random()*.5+(go>0&&go<up?.7:0),1)
      if(lit&&p.y<40&&(puffed-=dt)<0){
        puffed=.022
        const a=Math.random()*TAU,r=p.y<7?4.5+Math.random()*4:.6
        smoke.add(p.x+Math.cos(a)*.8,Math.max(.4,p.y),p.z+Math.sin(a)*.8,{size:p.y<7?1.5:1.1,life:2.4,vx:Math.cos(a)*r,vz:Math.sin(a)*r,vy:.5})
      }
      smoke.tick(dt)
      // Watch it lift off from the ground, then ride alongside and look down at the island.
      const c=Math.min(1,Math.max(0,go/3.4)),far=13+c*5+k*8,low=2.2+c*(p.y+4+k*9-2.2),turn=.5+t*.05
      at.set(p.x+Math.sin(turn)*far,Math.max(1.2,low),p.z+Math.cos(turn)*far)
      if(quick){camera.position.copy(at);quick=false}else camera.position.lerp(at,1-Math.exp(-dt*7))
      look.set(p.x,p.y+4.4-k*5,p.z);camera.lookAt(look)
      if(go>up+rest+down){tools.say('What a landing!');session.end()}
    }})
}
export const blocks=[...vehicles.map(vehicle),train]
