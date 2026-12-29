import * as T from './vendor/three.js'
import {harborHour} from './day-clock.js'
import {model,discard,setDetail} from './models.js'
import {duffy,gulls,seats} from './balboa.js'
import {X,Z,chart} from './bay-route.js'
import {miniature} from './newport.js'
import {carryTreat} from './outings.js'
import {citizen} from './cast.js'
import {bayTraffic} from './bay-traffic.js'
import {harborFish} from './harbor-fish.js'
import {townscape} from './townscape.js'
import {reflectable} from './reflection.js'
import {seafront} from './seafront.js'

export function harborScene(scene,camera){
  const {group,ferris,facade,peninsula,sand,island,coastSide}=miniature(seafront())
  const town=townscape(coastSide,camera,group),fleet=bayTraffic(group)
  const wake=new T.Vector4()
  group.add(coastSide.userData.ridge)
  scene.add(group)
  const glide=gulls(group),swim=harborFish(group)
  const passengers=[]
  function board(i){
    const actor=citizen([0,4,2,1][i])
    actor.scale.setScalar(.94)
    // Riders are posed with their hips 1.459 above their soles.
    actor.position.set([2.19,1.05,-.736,-2.13][i],seats.duffy.top-1.459,i%2?-1.176:1.176)
    actor.rotation.y=i===0?1.31:i%2?.21:2.91
    return actor
  }
  // Shores across the water swap to plain shapes until the boat gets close.
  const shores=[ferris,facade,peninsula,island].map(part=>({part}))
  const parts=(coastSide.userData.parts||[]).map(part=>({part}))
  const seen=new T.Frustum(),lens=new T.Matrix4(),view=new T.Box3(),corner=new T.Vector3()
  function detail(){
    // Three tests round bounds, which reach past the camera for a wide city.
    // The box around the view turns away wide pieces that sit behind it.
    camera.updateMatrixWorld()
    seen.setFromProjectionMatrix(lens.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    view.makeEmpty()
    for(let i=0;i<8;i++)view.expandByPoint(corner.set(i&1?1:-1,i&2?1:-1,i&4?1:-1).unproject(camera))
    for(const q of parts){
      q.box??=new T.Box3().setFromObject(q.part)
      q.part.visible=view.intersectsBox(q.box)&&seen.intersectsBox(q.box)
    }
    for(const q of shores){
      if(!q.part.visible)continue
      q.box??=new T.Box3().setFromObject(q.part)
      setDetail(q.part,q.box.distanceToPoint(camera.position)*1.7)
    }
  }
  const ring=model(p=>{
    p('ring','!#ffe86e',0,0,0,12.4,12.4,12.4,Math.PI/2)
    p('cone','!#ffd54e',0,2,0,1.96,2.51,1.96,Math.PI)
  })
  group.add(ring)
  const ray=new T.Raycaster(),water=new T.Plane(new T.Vector3(0,1,0),.84)
  let width,height,boat,color,angle=0
  const point=new T.Vector3()
  function screen(x,y){
    const q=point.set(X(x),-.84,Z(y)).project(camera)
    if(q.z>1)return [q.x>0?-40:width+40,height+40]
    return [(q.x+1)*width/2,(1-q.y)*height/2]
  }
  function ground(x,y){
    ray.setFromCamera(new T.Vector2(x/width*2-1,1-y/height*2),camera)
    const hit=ray.ray.intersectPlane(water,new T.Vector3())
    return hit?chart(hit.x,hit.z):[800,0]
  }
  let parked,guests=[],riders,greeting
  const robin={profile:6,seed:.253,section:'ride',pose:'sit',width:1,stature:.741,pace:0,gait:0,shade:0}
  function bayWheel(state,progress,t,mode,friend,w,h){
    group.visible=facade.visible=peninsula.visible=sand.visible=island.visible=coastSide.visible=true
    if(boat)boat.visible=false
    if(parked)parked.visible=false
    ring.visible=false
    guests=[]
    town.sail(state,t)
    swim(t,state.reefGarden)
    glide(t);wake.set(0,0,0,0)
    if(!riders||riders.friend!==friend){
      const guest=friend&&{...friend,stature:friend.stature*.739,section:'ride',pose:'sit',pace:0,gait:0}
      riders={robin,guest,friend,companions:guest?[guest]:[]}
    }
    riders.mode=mode
    const theta=progress*Math.PI*2
    ferris.userData.turn(theta)
    const seat=ferris.userData.cabin().add(ferris.position)
    const x=-seat.x,y=seat.y,z=facade.position.z-seat.z
    const portrait=w<h
    if(mode===2){
      camera.position.set(-17.61,portrait?47.17:31.22,portrait?-.17:12.582)
      camera.lookAt(18.147,8.85,44.764)
    }else if(mode===1){
      camera.position.set(x+.411,y-.056,z-.804)
      camera.lookAt(x-6.513,y-3.517,13.412)
    }else{
      const range=portrait?9.136:6.717
      camera.position.set(x+range*.38,y+.224+range*.046,z-range)
      camera.lookAt(x,y-.247,z)
    }
  }
  function land(frame,w,h){
    riders=null
    group.visible=facade.visible=peninsula.visible=sand.visible=island.visible=coastSide.visible=true
    guests=[]
    if(boat)boat.visible=false
    ring.visible=false
    if(!parked||parked.userData.canopy!==(frame.state.canopy||0)){
      if(parked)discard(parked)
      parked=duffy(frame.state.canopy||0)
      parked.userData.canopy=frame.state.canopy||0
      parked.scale.setScalar(.718)
      reflectable(parked);group.add(parked)
    }
    parked.visible=true
    const islandSide=frame.world.landing==='balboa',pierSide=frame.world.landing==='peninsula'
    parked.position.set(islandSide?-6.558:pierSide?24.73:3.916,-.519+.049*Math.sin(frame.t*1.34),
      islandSide?17.442:pierSide?35.913:-51.5)
    parked.rotation.y=1.59
    parked.rotation.x=.014*Math.sin(frame.t)
    ferris.userData.turn(frame.t*.232)
    swim(frame.t,frame.state.reefGarden)
    glide(frame.t)
    wake.set(parked.position.x,parked.position.z,-1.59,0)
    return town.look(frame,w,h)
  }
  function move(data,w,h){
    riders=null
    const {x,y,t,canopy,heading,dock,aboard,overview}=data
    guests=data.guests||[]
    greeting=data.greeting
    width=w;height=h;group.visible=true
    if(parked)parked.visible=false
    town.sail(data.state,t)
    swim(t,data.state?.reefGarden)
    wake.set(X(x),Z(y),heading,Math.min(1,(data.speed||0)/66))
    if(canopy!==color){
      for(const a of passengers)a.removeFromParent()
      if(boat)discard(boat)
      color=canopy;boat=duffy(color,true)
      boat.scale.setScalar(.76)
      reflectable(boat)
      for(const a of passengers)boat.add(a)
      group.add(boat)
    }
    while(passengers.length<=aboard){
      const actor=board(passengers.length)
      passengers.push(actor);boat.add(actor)
    }
    passengers.forEach((a,i)=>{
      a.visible=i<=aboard
      if(i===0)carryTreat(a,data.state?.frozenBanana)
      if(a.visible)a.userData.animate(t,0,Math.sin(t*1.11+i)*.29,i===0&&greeting?.waving,true)
    })
    boat.visible=true
    boat.position.set(X(x),-.54+.065*Math.sin(t*3),Z(y))
    boat.rotation.y=-heading;boat.rotation.x=.031*Math.sin(t*1.56)
    ring.visible=!!dock&&(overview||Math.hypot(x-dock[0],y-dock[1])>65)
    if(dock)ring.position.set(X(dock[0]),-.65,Z(dock[1]))
    ring.scale.setScalar(1+Math.sin(t*4)*.06)
    ferris.userData.turn(t*.232)
    glide(t)
    // A high chart view fits the length of the island on a narrow phone.
    const px=X(x),z=Z(y),portrait=w<h
    const back=!!data.reverse
    facade.visible=peninsula.visible=sand.visible=overview||back||z<7
    island.visible=overview||!back||z<18
    coastSide.visible=overview||!back||z>-28
    if(overview){
      if(portrait)camera.position.set(-122,276,8)
      else camera.position.set(-23,145,110)
      camera.lookAt(0,0,8)
      angle=Math.atan2(camera.position.x,camera.position.z-8)
    }else{
      // Clear the nearest roofs as the boat rounds the north side. Stop
      // the camera short of the pavilion when coming back to the launch.
      const north=back?T.MathUtils.smoothstep(z,-41,-25):1-T.MathUtils.smoothstep(z,-32,12)
      const over=(island.visible?north:0)*(1-T.MathUtils.smoothstep(Math.abs(px-4),52,68))
      const pullback=portrait?31:23
      const side=data.reverse?-1:1
      angle=data.reverse?Math.PI:0
      const sweep=back?-.377:.362
      angle+=sweep
      camera.position.set(px+side*pullback*Math.sin(sweep),pullback*.257+over*26,z+side*pullback*Math.cos(sweep))
      const display=back&&data.state?.skyDesign&&harborHour(data.state.minutes)==='lights'
      const lift=display?2.998*(1-T.MathUtils.smoothstep(z,-46,-33)):0
      camera.lookAt(px-side*3.53*Math.sin(sweep),3.54+lift,z-side*3.53*Math.cos(sweep))
    }
    camera.updateMatrixWorld()
  }
  function orient(dx,dy){
    return [dx*Math.cos(angle)+dy*Math.sin(angle),dy*Math.cos(angle)-dx*Math.sin(angle)]
  }
  return {group,move,screen,ground,orient,land,town,wake,bayWheel,
    clearView(subject){
      if(!parked||!subject)return
      const eye=camera.position
      // Look for a canopy between either face and the conversation camera.
      const blocks=(a,x,z,w,d)=>{
        for(let j=0;j<12;j++){
          const f=j/12
          if(Math.abs(eye.x+(a.x-eye.x)*f-x)<w&&Math.abs(eye.z+(a.z-eye.z)*f-z)<d)return true
        }
        return false
      }
      for(const a of [town.cast.get(0).position,subject.position]){
        if(blocks(a,parked.position.x,parked.position.z,2.29,3.81))parked.visible=false
        if(blocks(a,-10.6,-58,3.786,3.341)||blocks(a,10.6,-58,3.786,3.341))
          coastSide.userData.shops.visible=false
      }
    },
    populate(extras,t){
      detail()
      if(boat?.visible&&greeting)extras.waveFromBoat(greeting)
      town.populate(extras,t,island.visible,peninsula.visible,riders?.companions||guests)
      if(guests.length){
        const yaw=boat.rotation.y,c=Math.cos(yaw)*.76,s=Math.sin(yaw)*.76
        for(const [i,p] of guests.entries()){
          const x=[1.12,-.716,-2.196][i],z=i===1?1.176:-1.176
          extras.show(p,boat.position.x+c*x+s*z,boat.position.y-.166,boat.position.z+c*z-s*x,yaw+(i===1?2.89:.207))
        }
      }
      if(facade.visible)ferris.userData.passengers(extras,riders)
      fleet.populate(extras,t,boat?.visible?boat.position:null)
    }
  }
}
