import * as T from './vendor/three.js'

// Layer 1 is the waterfront skyline and moored boats. The deck, sky, water,
// characters and interface never enter this pass. Reuse it while stationary.
export function reflectable(root){
  root.traverse(object=>object.layers.enable(1))
}
const coarse=typeof matchMedia!=='undefined'&&matchMedia('(pointer:coarse)').matches
export function harborReflection(renderer,scene,uniforms){
  const mirror=new T.PerspectiveCamera()
  mirror.layers.set(1)
  const aim=new T.Vector3()
  const previous=new T.Vector3(Infinity,Infinity,Infinity)
  let last=-1,aspect=0,target,place
  return (camera,t,id)=>{
    if(!id){place=null;return}
    const moved=previous.distanceToSquared(camera.position)
    if(!renderer.shadowMap.needsUpdate&&id===place&&aspect===camera.aspect&&t>=last&&
      (moved<.001||(t-last<.13&&moved<16)))return
    place=id;last=t;aspect=camera.aspect
    previous.copy(camera.position)
    target??=new T.WebGLRenderTarget(coarse?448:896,coarse?256:512,{type:T.HalfFloatType,generateMipmaps:false})
    mirror.projectionMatrix.copy(camera.projectionMatrix)
    mirror.projectionMatrixInverse.copy(camera.projectionMatrixInverse)
    mirror.position.copy(camera.position)
    mirror.position.y=(id==='lake'?.388:-1.68)-camera.position.y
    camera.getWorldDirection(aim)
    aim.y*=-1
    mirror.lookAt(aim.add(mirror.position))
    mirror.updateMatrixWorld()
    uniforms.mirrorVP.value.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
    uniforms.shoreline.value=target.texture
    const shadows=renderer.shadowMap.needsUpdate
    renderer.shadowMap.needsUpdate=false
    renderer.setRenderTarget(target)
    renderer.setClearColor(0xaccfe5)
    renderer.render(scene,mirror)
    renderer.setRenderTarget(null)
    renderer.shadowMap.needsUpdate=shadows
  }
}
