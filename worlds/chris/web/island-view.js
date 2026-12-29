import * as T from './vendor/three.js'
import {model,setDetail} from './models.js'
import {sunlight,evening,sunPhase} from './daylight.js'
import {ribbons,relief,blueWater,altitude,drift} from './island-terrain.js'
import {grove} from './island-trees.js'
import {lamps} from './island-lights.js'
import {islandLife} from './island-life.js'
import {ferryPoint} from './island-guide.js'
import {layout,places} from './island-places.js'
import {changingBlocks,openLands,sixLands} from './island-cities.js'

const gold='#ffb630',cream='#f3efe4',navy='#173f53',red='#c8452f'
function skiff(){
  return model((p,b)=>{
    p('hull',navy,0,.3,0,9.6,1.5,3.1)
    p('hull',cream,0,.8,0,9.7,.5,3.16)
    p('box:teak','#a97b50',-.4,1.07,0,7.6,.05,2.5)
    p('box:paint',cream,-.5,1.55,0,5.6,.95,2.3)
    p('box:glass','#294653',-.5,1.62,0,5.64,.5,2.34)
    p('box:canvas',gold,-.6,2.14,0,6.4,.08,2.7)
    for(const s of [-1,1]){
      for(let j=-4;j<=4;j++)p('box:steel','#d8dcdd',j*.95,1.42,1.42*s,.04,.66,.04)
      p('box:steel','#d8dcdd',0,1.75,1.42*s,7.7,.04,.04)
      p('ring:paint',red,-2.33,1.3,s*1.5,.5,.5,1.6)
    }
    p('box:paint',cream,1.2,2.6,0,1.9,.8,1.9)
    p('box:glass','#294653',1.2,2.68,0,1.94,.44,1.94)
    p('box:paint',cream,1.2,3.04,0,2.2,.08,2.2)
    p('cyl:paint',navy,-1.4,2.8,0,.55,1.3,.55)
    p('cyl:paint',red,-1.4,3.1,0,.56,.3,.56)
    b('#d8dcdd',[1.2,3,0],[1.2,4.6,0],.06)
    p('box:canvas',red,.85,4.35,0,.7,.4,.02)
  })
}
// The miniature is created on the first map visit, and laid out again only when
// somebody adds, moves or removes a neighborhood.
export function islandScene(renderer,render){
  let island,plan
  function current(){
    if(plan!==layout()){
      plan=layout();island?.dispose();island=makeIsland(renderer,render)
    }
    return island
  }
  return {
    paint(...all){current().paint(...all)},
    project:(...all)=>current().project(...all),ground:(...all)=>current().ground(...all),
    isNew:id=>current().isNew(id),look:id=>current().look(id),top:id=>current().top(id),
    get places(){return places()}
  }
}
// Only the six by three neighborhood in Balboa is rebuilt when the player's plan changes.
function makeIsland(renderer,render){
  const scene=new T.Scene(),eye=new T.PerspectiveCamera(36,1,.55,960)
  scene.background=new T.Color('#8fcbdf')
  scene.fog=new T.Fog('#bcdce8',190,390)
  const light=new T.DirectionalLight('#ffebcb',3.47)
  light.position.set(-139,178,83)
  light.castShadow=true
  light.shadow.mapSize.set(1536,1536)
  light.shadow.bias=-.00034;light.shadow.normalBias=.093
  Object.assign(light.shadow.camera,{left:-154,right:154,top:151,bottom:-151,near:2,far:445})
  light.shadow.camera.updateProjectionMatrix()
  const fill=new T.HemisphereLight('#c8e9ff','#ffc497',1.32)
  scene.add(light,light.target,fill)
  let roads
  const trees=grove()
  const base=model((p,b)=>{
    roads=ribbons(p)
    sixLands(p,b,roads,trees.plant)
  })
  setDetail(base,115)
  scene.add(trees.meshes())
  const ocean=blueWater(roads),water=ocean.material.uniforms
  scene.add(base,roads.mesh,relief(),ocean)
  const minis=openLands(scene,()=>renderer.shadowMap.needsUpdate=true)
  const revise=changingBlocks(scene)
  let built,nightSky,glow
  const goldSun=new T.Color('#ff974e'),nightSun=new T.Color('#988fff')
  const goldHaze=new T.Color('#dc948b'),nightHaze=new T.Color('#383567')
  const goldFill=new T.Color('#d9c3d2'),nightFill=new T.Color('#748bc9')
  const goldSand=new T.Color('#ff8855'),nightSand=new T.Color('#a65175')
  function moving(object,x=0,y=0,z=0){
    object.position.set(x,y,z)
    object.traverse(m=>m.castShadow=false)
    scene.add(object)
    return object
  }
  const boat=moving(skiff())
  const life=islandLife(scene,roads)
  const illuminate=lamps(scene,roads)
  const point=new T.Vector3(),ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0),0)
  const previous=new T.Vector3()
  let w,h
  function project(x,z,y=altitude(x,z)){
    point.set(x,y,z).project(eye)
    if(point.z>1)return [-300,-300]
    return [(point.x+1)*w*.5,(1-point.y)*h*.5]
  }
  function ground(x,y){
    ray.setFromCamera(new T.Vector2(x/w*2-1,1-y/h*2),eye)
    const q=ray.ray.intersectPlane(plane,point)
    return q?[q.x,q.z]:[0,0]
  }
  function paint({t,view,blocks,course,scope=false,minutes=960},width,height){
    w=width;h=height
    minis.tick()
    const {night,gold:amber}=scope?{night:1,gold:0}:sunPhase(minutes)
    if(nightSky!==night||glow!==amber){
      nightSky=night;glow=amber
      light.intensity=3.47-night*2.52-amber*.31
      light.color.set('#ffebcb').lerp(goldSun,amber).lerp(nightSun,night)
      fill.intensity=1.32-night*.697
      fill.color.set('#c8e9ff').lerp(goldFill,amber).lerp(nightFill,night)
      fill.groundColor.set('#ffc497').lerp(goldSand,amber).lerp(nightSand,night)
      scene.fog.color.set('#bcdce8').lerp(goldHaze,amber).lerp(nightHaze,night)
      water.blueHour.value=night
      water.sunset.value=amber
      illuminate(night,amber)
      renderer.shadowMap.needsUpdate=true
    }
    if(!built||built!==blocks){
      revise(blocks);built=blocks
      renderer.shadowMap.needsUpdate=true
    }
    const aspect=w/h
    if(aspect!==eye.aspect){eye.aspect=aspect;eye.updateProjectionMatrix()}
    const u=course??((t*.008+.9)%1)
    const [bx,bz]=ferryPoint(u),[nextX,nextZ]=ferryPoint(u+.0001)
    const dir=Math.atan2(nextZ-bz,nextX-bx)
    boat.position.set(bx,.06*Math.cos(t*2.696),bz)
    boat.rotation.set(.049*Math.sin(t*1.291),-dir,.02*Math.sin(t*1.71),'YXZ')
    water.stern.value.set(bx,bz,Math.cos(dir),Math.sin(dir));water.clock.value=drift.value=t;water.sun.value.copy(light.position).normalize()
    life(t)
    let {x,z,pitch,yaw}=view
    const vertical=aspect<.83
    let dist=(vertical?Math.max(474,280/aspect):Math.max(303,514/aspect))/view.zoom
    if(scope)dist=view.dist
    if(course!=null){
      // Look in from the sea. Keep the ferry near the lower third while
      // the coastline naturally turns into frame around each headland.
      yaw=Math.atan2(bx*.53,bz)
      pitch=vertical?.821:.572
      dist=vertical?93:72
      const lead=vertical?21:17
      x=bx-Math.sin(yaw)*lead;z=bz-Math.cos(yaw)*lead
    }
    const horizontal=dist*Math.cos(pitch)
    eye.position.set(x+horizontal*Math.sin(yaw),dist*Math.sin(pitch),z+horizontal*Math.cos(yaw))
    eye.lookAt(x,0,z);eye.updateMatrixWorld()
    scene.fog.near=dist-(course==null?34:4)
    scene.fog.far=dist+(course!=null?145:vertical?270:190)
    // Share the depth resolve and palette with the harbor, including when
    // the player opened the island from a night walk.
    previous.copy(sunlight)
    const {afterglow,nightfall}=evening
    const gold=afterglow.value,previousNight=nightfall.value
    sunlight.copy(light.position).normalize()
    afterglow.value=amber;nightfall.value=night
    render(scene,eye)
    sunlight.copy(previous);afterglow.value=gold;nightfall.value=previousNight
  }
  function dispose(){
    minis.stop()
    // Shared shapes come back by themselves the next time they are drawn.
    scene.traverse(o=>{o.geometry?.dispose();if(o.isInstancedMesh)o.dispose()})
    light.dispose()
  }
  return {paint,ground,project,isNew:minis.isNew,look:minis.look,top:minis.top,dispose}
}
