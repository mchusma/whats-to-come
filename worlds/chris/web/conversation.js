import * as T from './vendor/three.js'

// Choose the side of the line between two people nearest the walking
// camera. Headroom is calculated from the actual height of the speech box.
export function conversation(camera){
  const left=new T.Vector3(),right=new T.Vector3(),look=new T.Vector3(),eye=new T.Vector3()
  const delta=new T.Vector3(),current=new T.Vector3(),base=new T.Quaternion()
  const reduce=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches
  let amount=0,sign=1,partner,focus=0
  return (a,b,frame)=>{
    if(!a||!frame){amount=0;partner=null;return 0}
    const {t,dt,cover,talking,dressing}=frame
    const scale=a.scale.x
    const together=talking&&b?.visible&&b!==a&&a.parent===b.parent&&a.position.distanceTo(b.position)<scale*8.67
    if(together){
      a.getWorldPosition(left);b.getWorldPosition(right)
      const gap=delta.subVectors(right,left).length()
      if(partner!==b){
        sign=(camera.position.x-left.x)*delta.z-(camera.position.z-left.z)*delta.x>0?1:-1
        partner=b
      }
      look.lerpVectors(left,right,.5)
      const normal=Math.atan2(delta.z*sign,-delta.x*sign)
      const yaw=normal-sign*.138
      const width=gap+scale*2.356
      const dist=Math.max(scale*5.82,width/(camera.aspect*.742))
      const pet=frame.speaker===3||frame.speaker===7
      const eyes=left.y+scale*a.children[0].scale.y*a.userData.eyeLine
      const other=right.y+(pet?scale*1.17:b.scale.y*b.children[0].scale.y*b.userData.eyeLine)
      const tilt=T.MathUtils.clamp(Math.atan2(eyes-other,gap),-.32,.391)
      const head=pet?scale*2.42:Math.max(eyes,other)-left.y
      const margin=Math.min(.58,Math.max(.24,cover))
      const space=dist*Math.tan(camera.fov*Math.PI/360)*2
      look.y+=head-space*(.105+.297*margin)
      eye.set(look.x+dist*Math.sin(yaw),left.y+head+.192*scale,look.z+dist*Math.cos(yaw))
      const face=Math.atan2(b.position.x-a.position.x,b.position.z-a.position.z)
      const side=face+sign*Math.PI*.5
      for(const [actor,dir] of [[a,-sign],[b,sign]]){
        const d=side+dir*.56-actor.rotation.y
        actor.rotation.y+=Math.atan2(Math.sin(d),Math.cos(d))*(reduce?1:1-Math.exp(-dt*12))
        actor.userData.animate(t,0,dir*.482,false,false,0,actor===b?1:-1,actor===b?-tilt:tilt)
      }
      focus=dist
    }else partner=null
    if(dressing){
      // Your own face, in the room above the strip. Walk round to the front
      // by turning them, so the camera only has to come closer.
      a.getWorldPosition(left)
      const tall=186*scale*a.children[0].scale.y,slope=Math.tan(camera.fov*Math.PI/360)*2,room=.83-dressing
      const dist=Math.max(tall/(room*slope),tall*.92/(slope*camera.aspect))
      const yaw=Math.atan2(camera.position.x-left.x,camera.position.z-left.z)
      look.copy(left).y+=tall*.5-dist*slope*(dressing+.03+room*.5-.5)
      eye.set(look.x+dist*Math.sin(yaw),look.y+dist*.1,look.z+dist*Math.cos(yaw))
      const d=yaw-.27-a.rotation.y
      a.rotation.y+=Math.atan2(Math.sin(d),Math.cos(d))*(reduce?1:1-Math.exp(-dt*11))
      a.userData.animate(t,0,.2,frame.pleased)
      focus=dist
    }
    const near=together||dressing
    amount=reduce?Number(!!near):T.MathUtils.lerp(amount,near?1:0,1-Math.exp(-dt*(near?7.73:9.4)))
    if(amount<.003){amount=0;return 0}
    if(amount>.998)amount=1
    current.copy(camera.position)
    base.copy(camera.quaternion)
    camera.position.copy(eye)
    camera.lookAt(look)
    camera.position.lerp(current,1-amount)
    camera.quaternion.slerp(base,1-amount)
    camera.updateMatrixWorld()
    return amount>.7?focus:0
  }
}
