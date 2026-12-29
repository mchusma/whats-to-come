import {movingModels} from './moving-models.js'

const paint=['#ffb54d','#d5e1da','#edf1e4','#0f7887','#b04b38','#1f4553','#e6be7c','#96c8c2']
const sides=[-1,1]
const length=278,wrap=x=>x>=length/2?x-length:x< -length/2?x+length:x
const road=(row,s)=>-86-row*24+s*1.34

// Distance from the front bumper to a pedestrian who is in our lane
// or will reach it before this vehicle clears the crossing.
export function clearance(car,p){
  const ahead=(p.x-car.x)*car.sign,side=p.z-car.z
  if(ahead< -car.half||ahead>24||Math.abs(side)>5.168)return Infinity
  if(Math.abs(side)>1.598){
    const across=p.vz||0
    if(side*across>=0||Math.abs(side+across*.343)>1.598+Math.abs(across)*(ahead+car.half)/Math.max(3,car.speed))return Infinity
    // Once a vehicle is fully committed to the crosswalk, let it finish.
    if(ahead<car.half+.689&&Math.abs(side)>2.4)return Infinity
  }
  return ahead-car.half-1.14
}
function shape(car,i,p){
  const {half,bus}=car
  const tint=paint[(i*7+Math.floor(i/4))%paint.length]
  p('soft',tint,0,.523,0,half*2,.945,1.77)
  p('soft','#1d3745',bus?0:-.14,bus?1.369:1.037,0,bus?half*2-.101:half*1.54,bus?1.481:.94,1.649)
  p('soft',bus?'#fff1d7':'#d8e6e1',bus?0:-.13,bus?2.032:1.472,0,bus?half*2-.134:half*1.084,bus?.231:.167,bus?1.67:1.374)
  p('box','!#ffe876',half,.59,0,.079,.114,1.113)
  p('box','!#ec392b',-half,.622,0,.079,.133,1.37)
  for(const s of sides)for(const k of sides)
    p('cyl','#1c2a33',s*half*.663,.359,k*.809,.77,.181,.77,Math.PI/2)
  p('shade','#fff',0,.019,0,half*3.2,1,3.29)
  if(!bus)return
  p('box','#324b5b',0,2.159,0,half*1.307,.085,1.422)
  for(const s of sides){
    p('box','#f5ece0',0,.81,s*.876,half*1.972,.216,.071)
    for(const j of [-2,-1,0,1,2]){
      p('box',tint,j*1.181,1.46,s*.856,.112,1.208,.062)
      if(j===2)continue
      p('box','#537077',j*1.181+.516,1.12,s*.824,.466,.484,.07)
      p('leaf',j%2?'#eca56d':'#b3704f',j*1.181+.541,1.46,s*.833,.34,.363,.081)
    }
  }
  p('box','!#9ff6e9',half-.037,1.823,0,.041,.132,1.242)
}

export function boulevard(){
  const lanes=[]
  for(let row=0;row<4;row++)for(const s of sides){
    const n=row===3?5:7+row%2
    const lane=[]
    for(let j=0;j<n;j++){
      const bus=(j+row*2+(s===1?3:0))%7===0
      const x=wrap(-136+(j*length/n+row*61+s*31+length)%length)
      const max=7.646+row*.886
      lane.push({x,z:road(row,s),sign:s,bus,half:bus?3.176:1.94+j%3*.12,speed:max,max})
    }
    lanes.push(lane)
  }
  const cars=lanes.flat()
  const {group,update}=movingModels(cars,shape)
  let previous
  function animate(t,walkers,actors){
    const dt=previous===undefined?0:Math.max(0,Math.min(.1,t-previous))
    previous=t
    for(const lane of lanes)for(let i=0;i<lane.length;i++){
      const car=lane[i]
      const next=lane[(i+car.sign+lane.length)%lane.length]
      let gap=wrap((next.x-car.x)*car.sign)-car.half-next.half-1.616
      if(gap< -length*.25)gap+=length
      for(const p of walkers){
        if(Math.abs(p.z-car.z)>5.168)continue
        gap=Math.min(gap,clearance(car,p))
      }
      for(const a of actors.values())if(a.visible)gap=Math.min(gap,clearance(car,a.position))
      const desired=Math.min(car.max,Math.sqrt(13*Math.max(0,gap)))
      car.speed=Math.min(car.speed+dt*4.174,desired)
      // A player stepping into an already stopped shuttle can still exit
      // on the other side. It waits until both lanes are clear.
      car.advance=Math.max(0,Math.min(gap,dt*car.speed))
    }
    for(const car of cars){
      car.x=wrap(car.x+car.advance*car.sign)
      car.transform.makeRotationY(car.sign===1?0:Math.PI).setPosition(car.x,.271,car.z)
    }
    update()
  }
  return {group,animate}
}
