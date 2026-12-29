import * as T from './vendor/three.js'
import {movingModels} from './moving-models.js'
import {waterTaxiCrew} from './street-life.js'
import {boatWakes} from './water.js'
import {seats} from './duffy.js'

const cream='#ece6d6',varnish='#8a4824',ink='#2b3a42',steel='#dfe4e6',vinyl='#e6dcc4'
const fabric=['#22807a','#d8992f','#b8402f','#2b5d74','#a94a44','#3a8790','#c9713a']
const port=[-1,1]
const half=Math.PI/2
// Launches run in opposite directions around the bay. A third, smaller
// circuit hugs the canal walls, leaving the middle free for the Duffy.
// Sample by distance for equal speed in bends and on the straight.
function passage(points){
  const curve=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)),true,'catmullrom',.317)
  const length=curve.getLength()
  const samples=curve.getSpacedPoints(360)
  return {length,read(distance,out){
    const u=T.MathUtils.euclideanModulo(distance,length)*360/length
    const j=Math.min(359,Math.floor(u))
    return out.lerpVectors(samples[j],samples[j+1],u-j)
  }}
}
function routes(){
  return [
    passage([[-38,-43],[-5,-43],[29,-43],[54,-43],[73,-31],[81,-12],[80,9],
      [68,26],[46,31],[9,32],[-41,31.5],[-66,27],[-76,11],[-76,-12],[-65,-34]]),
    passage([[-26,-33.62],[9,-33.63],[38,-33.41],[60,-28.33],[67,-12],[66,8],
      [54,19],[31,22],[-4,22.61],[-33,22.4],[-53,13],[-56,-5],[-49,-24]]),
    passage([[18.397,-4],[18.3,-14],[18.218,-18],[20.631,-21.481],[24.594,-21.447],[26.392,-18.527],
      [26.413,-6.368],[26.221,9.417],[25.62,13.163],[21.741,14.476],[18.517,12.38],[18.269,8.843]])
  ]
}
// Local +X points toward the bow. Seats and rails share one transform.
function launch(p,b,color,ferry){
  const w=ferry?4.35:3.19,L=ferry?10.93:7.146,end=ferry?3.71:2.178
  const {top}=seats[ferry?'ferry':'launch'],side=ferry?1.25:.94,roof=ferry?3.25:3.0
  p('hull','#fff',0,0,0,L,ferry?1.68:1.132,w)
  p('box:teak','#a97c52',-.311,.43,0,L*.78,.08,w*.8)
  p('soft',cream,L*.348,.6,0,L*.17,.24,w*.5)
  p('box:varnish',varnish,end+.32,.95,0,.09,.62,w*.62,0,0,-.2)
  for(const s of port){
    // Lockers under vinyl cushions, a varnished coaming, thin bright poles.
    p('box',cream,-.35,(top+.36)/2,s*side,end*1.86,top-.62,.6)
    p('soft',vinyl,-.35,top-.1,s*side,end*1.88,.2,.72)
    p('soft',color,-.35,top+.26,s*(side+.36),end*1.88,.46,.15,-s*.12)
    p('box:varnish',varnish,-.33,top+.06,s*w*.44,end*2.06,.09,.09)
    for(const x of [-end,-.35,end*.74])b(steel,[x,.7,s*w*.44],[x,roof-.12,s*w*.44],.06)
    b(steel,[-end,roof-.12,s*w*.44],[end*.74,roof-.12,s*w*.44],.05)
    p('ball',s===1?'!#2fbf74':'!#e0443a',end+.9,.92,s*w*.24,.12,.12,.12)
    for(const x of [-end*.7,end*.45]){p('cyl','#f1eee4',x,.18,s*w*.52,.24,.56,.24);b('#d2bd92',[x,.4,s*w*.52],[x,top,s*w*.45],.03)}
  }
  b(varnish,[-end-.6,.6,0],[-end-.95,2.0,0],.05)
  p('box:canvas','#b8402f',-end-1.3,1.72,0,.74,.44,.015,0,.1,.14)
  if(ferry){
    // The Balboa ferry: a flat steel canopy with panels and life rings.
    p('box',cream,-.41,roof,0,8.9,.12,4.2);p('box',color,-.41,roof-.02,0,8.96,.2,4.05)
    for(let j=0;j<7;j++)p('box:solar','#16294a',-3.285+j*.987,roof+.1,0,.92,.05,3.3)
    p('cyl:steel','#9aa4a8',2.212,roof+.4,.046,.06,.7,.06);p('ball','!#ffe293',2.212,roof+.78,.046,.13,.13,.13)
    p('box',color,3.35,1.25,0,.1,1.2,2.9);p('pane','#2c4a58',3.36,2.15,0,.05,.8,2.7)
    for(const s of port)for(let j=-1;j<=1;j++)p('ring','#d0552f',j*2.3,1.02,s*2.14,.62,.62,2.6)
    return Array.from({length:7},(_,i)=>[(i%4-1.51)*1.322,i<4?1.25:-1.25,i<4?Math.PI:0,'sit'])
  }
  for(let j=-4;j<=4;j++){
    const x=j*.51-.35
    p('box:canvas',j%2?color:cream,x,roof,0,.51,.03,w*.92)
    for(const s of port)p('box:canvas',j%2?color:cream,x,roof-.11,s*w*.46,.51,.2,.02)
  }
  return [[-1.458,.94,Math.PI,'sit'],[.433,.94,Math.PI,'sit'],[-.94,-.94,0,'sit'],[1.061,-.94,.42,'sit']]
}
// A sit-on kayak: a rolled shell with a dished cockpit and a padded back.
function scull(p,color){
  p('ball',color,0,.02,0,5,.62,1.3)
  p('ball',cream,.1,.17,0,4.5,.36,1.02)
  p('ball',ink,-.05,.27,0,1.9,.24,.78)
  p('soft',ink,-.62,.5,0,.12,.44,.62,0,0,.2)
  for(const s of port)p('cyl:chrome',steel,s*2.2,.27,0,.05,.05,.3,Math.PI/2)
  p('cyl',ink,1.55,.31,0,.44,.05,.44)
  return [[0,0,half,'blade']]
}

// Batch hulls, awnings, and navigation lights by material.
// Reuse the paint and local matrices for an entire outing.
export function bayTraffic(parent){
  const lanes=routes()
  const fleet=[]
  for(const [lane,count,speed] of [[0,7,3.061],[1,7,-2.314],[2,6,2.933]]){
    for(let i=0;i<count;i++){
      const ferry=lane===0&&i%4===0,small=lane===2||!ferry&&i%3===1
      const offset=(i+(lane?.366:.107))/count
      fleet.push({lane,speed,offset,small,ferry,slide:0})
    }
  }
  const {group,update}=movingModels(fleet,(boat,index,p,b)=>{
    const color=fabric[(index*3+boat.lane)%fabric.length]
    const seats=boat.small?scull(p,color):launch(p,b,color,boat.ferry)
    boat.crew=waterTaxiCrew(index,seats)
  })
  const wakes=boatWakes(fleet.length)
  parent.add(group)
  const at=new T.Vector3(),ahead=new T.Vector3()
  let previous
  function populate(extras,t,player){
    const dt=previous===undefined||t<previous?1:Math.min(.25,t-previous)
    previous=t
    for(const [i,boat] of fleet.entries()){
      const {lane,speed,offset,small,ferry,transform}=boat
      const route=lanes[lane],d=offset*route.length+speed*t
      route.read(d,at)
      route.read(d+speed*.688,ahead)
      const yaw=Math.atan2(at.z-ahead.z,ahead.x-at.x)
      const c=Math.cos(yaw),s=Math.sin(yaw)
      let avoid=0
      if(player){
        const dx=player.x-at.x,dz=player.z-at.z
        const along=dx*c-dz*s,side=dx*s+dz*c
        const safe=ferry?5.116:small?3.59:4.716
        if(Math.abs(side)<safe&&Math.abs(along)<22){
          const sign=boat.slide&&Math.abs(boat.slide)>1.361?Math.sign(boat.slide):side>0?-1:1
          avoid=sign*(safe-Math.abs(side))*(1-T.MathUtils.smoothstep(Math.abs(along),8,22))
        }
      }
      boat.slide+=(avoid-boat.slide)*(1-Math.exp(-dt*3))
      const x=at.x+s*boat.slide,z=at.z+c*boat.slide,y=-.726+.038*Math.sin(t*2.165+i)
      transform.makeRotationY(yaw).setPosition(x,y,z)
      const scale=ferry?1.29:small?.55:.94
      wakes.set(i,x,z,yaw,scale)
      for(const p of boat.crew){
        // The crew measure from the soles, so this puts their hips on the cushion.
        const base=small?.323:ferry?.463:.42
        extras.show(p,x+c*p.x+s*p.z,y+base,z+c*p.z-s*p.x,yaw+p.angle)
      }
    }
    update()
    wakes.done()
  }
  return {populate}
}
