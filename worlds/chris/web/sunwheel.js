import * as T from './vendor/three.js'
import {cream,ink,model,gold} from './models.js'
import {lettering,datePalm,flowers} from './balboa.js'
import {movingModels} from './moving-models.js'
import {rideGuests} from './street-life.js'
import {citizen} from './cast.js'

const sides=[-1,1],melon='#f0533e',berry='#b72955',sea='#046488'
const half=Math.PI/2
const forward=new T.Vector3(),right=new T.Vector3(),sky=new T.Vector3(),position=new T.Vector3()
const height=new T.Vector3(0,1,0)

// Each car uses an arc-length sample. Keeping its right vector horizontal
// prevents the train from rolling over as it comes around the hairpin.
function carriage(car,i,p,b){
  const enamel=[melon,'#fca52c',sea,'#0ca2ab',berry][i]
  p('soft',ink,0,.323,0,1.861,.39,2.188)
  p('soft',enamel,0,.679,0,2.292,.813,2.797)
  p('soft',gold,0,.661,.028,2.324,.157,2.811)
  p('soft',ink,0,1.078,-.367,2.109,.333,1.891)
  p('soft',enamel,0,1.118,1.01,2.225,.764,.737)
  for(const side of sides){
    p('soft',sea,side*.527,1.545,-.771,.951,1.434,.394,-.126)
    p('soft',cream,side*.527,1.883,-.819,.912,.213,.408,-.126)
    p('soft',enamel,side*1.024,1.081,-.18,.218,.572,2.03)
    b(ink,[side*.993,1.231,.653],[side*.992,1.59,.396],.17)
    p('ball','!#ffd893',side*.683,1.197,1.369,.46,.46,.26)
    p('cyl',gold,side*1.155,.928,.712,.5,.12,.5,0,0,half)
    for(const z of [-.88,.88])p('cyl',ink,side*.713,.207,z,.34,.444,.592,0,0,half)
  }
  p('cyl',gold,0,1.592,.391,.2,2.06,.2,0,0,half)
  p('soft',ink,0,.437,-1.522,.282,.328,.736)
}

export function sunrunner(area,track){
  const cars=Array.from({length:5},()=>({basis:new T.Matrix4()}))
  const convoy=movingModels(cars,carriage)
  const guests=rideGuests('sunrunner',10)
  const gap=3.153/track.getLength()
  for(const [i,p] of guests.entries()){
    p.basis=cars[i>>1].basis
    p.stature*=.691
  }
  area.add(convoy.group)
  function update(progress){
    for(const [i,car] of cars.entries()){
      const u=T.MathUtils.euclideanModulo(progress-i*gap,1)
      track.getPointAt(u,position)
      track.getTangentAt(u,forward)
      right.crossVectors(height,forward).normalize()
      sky.crossVectors(forward,right)
      car.transform.makeBasis(right,sky,forward).setPosition(position)
    }
    convoy.update()
  }
  function populate(extras){
    area.updateWorldMatrix(true,false)
    for(const car of cars)car.basis.multiplyMatrices(area.matrixWorld,car.transform)
    for(const p of guests){
      position.set(p.x,.222,p.z).applyMatrix4(p.basis)
      extras.show(p,position.x,position.y,position.z,0)
    }
  }
  return {update,populate,cars}
}

export function fairground(area){
  const garden=model((p,b)=>{
    p('pavers','#f0bb84',0,-.112,-10.348,59.87,.326,11.627)
    // Golden entrance arch, with a star map above the open ticket windows.
    for(const s of sides){
      p('box',sea,s*5.6,2.945,-8.802,.681,5.925,.872)
      p('box',cream,s*5.6,1.026,-8.81,1.043,1.959,1.194)
      p('soft',gold,s*5.6,4.38,-8.78,1.05,.42,1.1)
      p('ball',gold,s*5.6,6.48,-8.79,1,.95,1)
      for(let j=0;j<3;j++)p('soft',gold,s*(7.04+j*.513),5.468,-8.68,.359,1.131-j*.266,.658,0,0,-s*.093)
      for(let j=0;j<3;j++){
        const x=s*(3+j*3.044),h=j===0?14:j===1?10:7
        if(j<2){
          for(let k=0;k<2;k++){
            const y=h-2.3-k*3.316
            p('soft',sea,x,y,-14.064,.79,1.31,.197)
            p('ball',sea,x,y+.671,-14.06,.789,.829,.188)
            p('soft',cream,x,y-.79,-13.958,1.42,.25,.36)
          }
          for(let k=0;k<8;k++){
            const a=k*.7854
            p('soft',gold,x+Math.sin(a)*1.676,h-.751,-16+Math.cos(a)*1.676,.52,.992,.4,0,a)
          }
        }
        if(j===2){
          datePalm(p,b,s*10.34,-13.194,9.312,s*.421)
          flowers(p,s*11.815,-7.953,.041,1.131)
        }
      }
      for(let k=0;k<3;k++)datePalm(p,b,s*(14.48+k*6.015),-25.624,9.611+k*.654,s*.46,0,true)
    }
    // The lowest gondola skims the loading deck half a metre above
    // the street. Leave a full curb between its rail and the cars.
    p('box',sea,-17,.141,-6.129,11.414,.464,3.144)
    p('boards','#d89559',-17,.387,-6.129,11.448,.107,3.154)
    p('box',cream,-17,.378,-4.543,11.517,.13,.134)
    p('pavers',cream,-25.364,.016,-5.735,9.166,.135,3.135)
    for(let j=-3;j<=3;j++){
      const x=-17+j*1.768
      p('cyl',gold,x,.923,-4.724,.17,1.112,.17)
      p('ball','!#fff1aa',x,1.51,-4.724,.3,.3,.3)
    }
    for(const y of [.836,1.426])b(sea,[-22.341,y,-4.724],[-11.656,y,-4.724],.15)
    for(const s of [-1,1]){
      p('box',cream,-17+s*5.989,.114,-6.264,.61,.368,2.857)
      for(const j of [0,1]){
        p('cyl',sea,-17+s*5.467,1,-5.298-j*1.956,.3,1.241,.3)
        p('ball','!#ffe6b2',-17+s*5.467,1.64,-5.298-j*1.956,.5,.5,.5)
      }
    }
    p('soft',gold,0,5.373,-8.68,13.541,2.249,1.14)
    p('soft',sea,0,5.394,-8.088,13.137,1.921,.142)
    for(const s of sides)for(let i=-7;i<=7;i++)p('ball','!#fff4b6',i*.87,5.39+s*.985,-7.98,.28,.28,.24)
    for(let j=0;j<12;j++){
      const a=j*.523599
      p('cone',gold,Math.sin(a)*3.8,20.283+Math.cos(a)*3.8,-13.83,.647,1.664,.233,0,0,-a)
    }
    p('cyl',sea,0,20.283,-13.533,6.091,.225,6.091,half)
    p('ring',gold,0,20.283,-13.298,6.05,6.05,12)
    for(let j=0;j<12;j++){
      const a=j*.523599
      p('soft',cream,2.361*Math.sin(a),20.283+2.361*Math.cos(a),-13.329,.32,.62,.24,0,0,-a)
    }
    b(gold,[0,20.283,-13.18],[-1.347,21.076,-13.18],.233)
    b(gold,[0,20.283,-13.18],[1.389,21.679,-13.18],.164)
    p('ball',gold,0,20.283,-13.05,.348,.348,.271)
    // Reserved paths between the plaza's snack carts and the gardens.
    for(const side of sides){
      for(const [j,h] of [[0,10.2],[1,8.2],[2,11.3]]){
        const x=side*(17.5+4.8*j)
        datePalm(p,b,x,5.363,h,-side*.453)
        flowers(p,x,5.873,0,1.461)
      }
      for(const x of [6.24,11.74,17.24,22.74]){
        p('pavers',cream,side*x+.5,.195,18.667,5.069,.513,1.452)
        for(const dx of [-1.59,0,1.61])flowers(p,side*x+dx+.5,18.677,.45,1.079)
      }
      p('cyl',sea,side*16.871,3.384,15.62,.36,6.781,.36)
      p('ball','!#fff1a7',side*16.861,6.896,15.63,.856,1.052,.859)
      const x=side*12.5
      p('shade','#fff',x,.057,10.957,5.71,1,3.156)
      p('soft',side===1?sea:melon,x,1.041,10.957,3.276,1.69,1.686)
      p('soft',cream,x,1.804,10.957,3.55,.34,1.9)
      for(const s of sides){
        p('cyl',ink,x+s*1.182,.581,11.78,.98,.3,.98,half)
        p('cyl',gold,x+s*1.182,.586,11.95,.6,.14,.6,half)
        p('cyl',ink,x+s*1.44,2.824,11.273,.18,2.221,.18)
      }
      for(let j=-3;j<=3;j++){
        const color=j%2?cream:side<0?berry:sea
        p('soft',color,x+j*.521,3.759,10.967,.55,.32,2.2,.169)
        p('ball',color,x+j*.521,3.469,12.013,.57,.5,.32)
        p('cyl',j%2?gold:cream,x+j*.427,2.134,11.57,.234,.411,.231)
        p('ball',side<0?'#ffc671':'#ff7966',x+j*.427,2.394,11.57,.339,.327,.341)
      }
    }
    p('cyl',sea,0,.018,11.44,7.668,.025,7.668)
    p('cyl',cream,0,.032,11.44,7.087,.009,7.087)
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8,r=2.334
      p('cone',i%2?melon:gold,r*Math.sin(a),.04,11.44+r*Math.cos(a),.664,i%2?1.543:2.161,.006,half,0,-a)
    }
    p('cyl',gold,0,.038,11.44,2.302,.006,2.302)
  })
  area.add(garden)
  lettering(area,'SUNWHEEL GARDENS',0,5.397,-7.937,12.269,1.542)
  const balloons=Array.from({length:2},(_,i)=>({side:i?1:-1}))
  const bunch=movingModels(balloons,({side},i,p,b)=>{
    for(let j=0;j<7;j++){
      const x=Math.sin(j*2.397)*.927,y=3.666+j*.412,z=Math.cos(j*2.397)*.641
      const color=[berry,gold,sea,'#fa8096',melon,'#37c5ba','#ffb434'][(i+j)%7]
      b(cream,[0,0,0],[x,y,z],.06)
      p('ball',color,x,y,z,1.032,1.338,.984)
      p('cone',color,x,y-.675,z,.27,.22,.27)
      p('ball',cream,x-.196,y+.374,z+.343,.129,.19,.087)
    }
  })
  area.add(bunch.group)
  return t=>{
    for(const {side,transform} of balloons)
      transform.makeRotationZ(side*.072+Math.sin(t*1.437+side)*.115).setPosition(side*13.827,1.644,11.19)
    bunch.update()
  }
}

// Only the ride being followed swaps its regular passengers for Robin and
// the crew. The other rides and all unclaimed seats keep their usual riders.
export function parkParty(scene,extras){
  let robin,ride,clock,firstPerson,crew=[]
  const neighbors=[]
  function board(attraction,t,view,guests){
    ride=attraction;clock=t;firstPerson=view===1;crew=guests
    if(robin)robin.visible=false
  }
  function show(p,x,y,z,angle){
    const scale=p.stature/p.baseHeight
    if(p.ticket===0){
      if(firstPerson)return
      if(!robin){
        robin=citizen(0)
        robin.matrixAutoUpdate=false
        scene.add(robin)
      }
      robin.visible=true
      robin.matrix.copy(p.basis).setPosition(x,y,z).scale(position.setScalar(scale*.914))
      robin.matrixWorldNeedsUpdate=true
      robin.userData.animate(clock,0,.057,ride!=='wheel'||clock%6<2.3,true)
      return
    }
    const invited=crew?.[p.ticket-1]
    if(!invited)return extras.show(p,x,y,z,angle)
    let q=neighbors[p.ticket]
    if(q?.id!==invited.id){
      q=neighbors[p.ticket]={...invited,section:'ride',pace:0,gait:0}
    }
    q.stature=invited.stature*scale
    q.basis=p.basis
    q.pose=p.pose
    extras.show(q,x,y,z,angle)
  }
  const seats={show}
  return {board,forRide:name=>name===ride?seats:extras,includes:p=>!!ride&&crew?.some(q=>q.id===p.id)}
}
