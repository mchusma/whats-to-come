import * as T from './vendor/three.js'
import {citizen} from './cast.js'
import {outfit,fitting} from './wardrobe.js'
import {props,propGeometry} from './creature-props.js'
import {evening,sunlight} from './daylight.js'
import {gale} from './moods.js'

// Small pictures for the look strip, of you or of one thing you could carry.
// They are drawn in a corner of the game's own canvas just before the next
// frame covers it, so there is no second renderer to keep.
const size=128,paper='#f6e7c8'
export function portraits(renderer){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(24,1,.1,40),me=citizen(9,false,{profile:0,seed:.13,shape:'cat',hat:''})
  const rig=me.children[0],spot=new T.Vector3(),port=new T.Vector4(),clear=new T.Color(),noon=new T.Vector3(-.42,.62,.66)
  scene.add(me)
  // Always a fine morning in a picture, whatever it is outside.
  function morning(draw){
    const {afterglow,nightfall}=evening,was=[afterglow.value,nightfall.value,gale.value],sun=sunlight.clone()
    afterglow.value=nightfall.value=0;gale.value=[0,0,0,0];sunlight.copy(noon).normalize()
    try{draw()}finally{[afterglow.value,nightfall.value,gale.value]=was;sunlight.copy(sun)}
  }
  function frame(look,only){
    const d=outfit(look),s=rig.scale.y
    me.userData.wear(d,1)
    me.userData.animate(1.9)
    rig.material.visible=!only
    let far
    if(only){
      const g=propGeometry(only,2),{at}=props[only],[up,w,h]=fitting(d,at)
      g.computeBoundingSphere()
      spot.copy(g.boundingSphere.center)
      if(at==='hand')spot.add(new T.Vector3().fromArray(me.userData.uniforms.pose.value[1].elements,4))
      else spot.set(spot.x*w,spot.y*h+up,spot.z*w)
      spot.multiplyScalar(s)
      far=g.boundingSphere.radius*s*(at==='hand'?1:w)*4.9
    }else{
      spot.set(0,(d.kind.crown+8)*s*.5,0)
      far=Math.max(d.kind.crown+16,122)*s*2.55
    }
    camera.position.set(spot.x+far*.2,spot.y+far*(only?.2:.06),spot.z+far)
    camera.lookAt(spot)
  }
  return jobs=>{
    const canvas=renderer.domElement,ratio=renderer.getPixelRatio()
    renderer.getViewport(port);renderer.getClearColor(clear)
    const alpha=renderer.getClearAlpha()
    renderer.setRenderTarget(null)
    renderer.setViewport(0,0,size/ratio,size/ratio)
    renderer.setScissor(0,0,size/ratio,size/ratio)
    renderer.setScissorTest(true)
    renderer.setClearColor(paper,1)
    morning(()=>{
      for(const {to,look,only} of jobs){
        frame(look,only)
        renderer.clear()
        renderer.render(scene,camera)
        to.width=to.height=size
        to.getContext('2d').drawImage(canvas,0,canvas.height-size,size,size,0,0,size,size)
      }
    })
    renderer.setScissorTest(false)
    renderer.setViewport(port)
    renderer.setClearColor(clear,alpha)
  }
}
