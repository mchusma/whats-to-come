// Turns the things a land builds into boxes on the ground.
import * as T from './vendor/three.js'

const corner=new T.Vector3(),frame=new T.Matrix4(),one=new T.Matrix4()
// One box per part, so a gate can be walked through and a tree top ducked under.
function partBox(box,matrix,out){
  const e=matrix.elements
  let low=Infinity,high=-Infinity,x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity
  for(let i=0;i<8;i++){
    corner.set(i&1?box.max.x:box.min.x,i&2?box.max.y:box.min.y,i&4?box.max.z:box.min.z).applyMatrix4(matrix)
    low=Math.min(low,corner.y);high=Math.max(high,corner.y)
    x0=Math.min(x0,corner.x);x1=Math.max(x1,corner.x);z0=Math.min(z0,corner.z);z1=Math.max(z1,corner.z)
  }
  if(![low,high,x0,x1,z0,z1].every(Number.isFinite)||low>=1.9||high<.25)return
  // Upright parts keep their own turn. Tilted ones get a plain box.
  if(Math.abs(e[4])+Math.abs(e[6])<.02*Math.abs(e[5])&&Math.abs(e[1])+Math.abs(e[9])<.02*Math.abs(e[5])){
    const sx=Math.hypot(e[0],e[2]),sz=Math.hypot(e[8],e[10])
    corner.set((box.min.x+box.max.x)/2,0,(box.min.z+box.max.z)/2).applyMatrix4(matrix)
    out.push({x:corner.x,z:corner.z,w:(box.max.x-box.min.x)*sx,d:(box.max.z-box.min.z)*sz,turn:Math.atan2(e[2],e[0]),top:high})
  }else out.push({x:(x0+x1)/2,z:(z0+z1)/2,w:x1-x0,d:z1-z0,turn:0,top:high})
}
const covers=(a,b)=>{
  const c=Math.cos(a.turn),s=Math.sin(a.turn),r=Math.hypot(b.w,b.d)/2,dx=b.x-a.x,dz=b.z-a.z
  return a!==b&&a.top>=b.top-1&&Math.abs(dx*c+dz*s)+r<=a.w/2&&Math.abs(dz*c-dx*s)+r<=a.d/2
}
const attached=(thing,root)=>{for(let o=thing;o;o=o.parent)if(o===root)return true;return false}
// Things not added to the scene yet are read as if they stood in it.
function toLand(thing,root){
  thing.updateWorldMatrix(true,true)
  return attached(thing,root)?frame.copy(root.matrixWorld).invert():frame.identity()
}
export function boxesOf(thing,root){
  const inverse=toLand(thing,root).clone(),parts=[],only=thing.userData.solidOnly
  thing.traverse(m=>{
    if(m.visible===false||parts.length>1200)return
    // Plants are drawn elsewhere and only say how much room they take.
    if(m.userData.solidBox)return partBox(m.userData.solidBox,one.multiplyMatrices(inverse,m.matrixWorld),parts)
    if(!m.isMesh||only)return
    m.geometry.boundingBox??m.geometry.computeBoundingBox()
    if(m.isInstancedMesh)for(let i=0;i<Math.min(m.count,400);i++){
      m.getMatrixAt(i,one)
      partBox(m.geometry.boundingBox,one.premultiply(m.matrixWorld).premultiply(inverse),parts)
    }else partBox(m.geometry.boundingBox,one.multiplyMatrices(inverse,m.matrixWorld),parts)
  })
  parts.sort((a,b)=>b.w*b.d-a.w*a.d)
  const kept=[]
  for(const p of parts)if(!kept.some(k=>covers(k,p)))kept.push(p)
  return kept.slice(0,80)
}
// Where a thing is and how far it reaches, for touch() and use().
const whole=new T.Box3(),at=new T.Vector3()
export function reach(thing,root){
  if(!thing?.isObject3D){
    const p=thing?.position??thing
    return Array.isArray(p)?{x:+p[0],z:+(p[2]??p[1])}:{x:+p?.x,z:+p?.z}
  }
  if(thing.visible===false)return null
  if(!attached(thing,root))return null
  thing.getWorldPosition(at)
  root.worldToLocal(at)
  let r=thing.userData.landReach
  if(!r){
    whole.setFromObject(thing)
    root.updateWorldMatrix(true,false)
    const o=root.matrixWorld.elements
    r=thing.userData.landReach=whole.isEmpty()?[0,0,0,0,1]:[whole.min.x-o[12]-at.x,whole.max.x-o[12]-at.x,whole.min.z-o[14]-at.z,whole.max.z-o[14]-at.z,whole.max.y-o[13]]
  }
  return {x:at.x,z:at.z,y:Math.min(2.6,Math.max(.6,r[4]*.75)),r}
}
// How far you are from the edge of a thing. Standing inside it is zero.
export function gap(p,x,z){
  if(!p.r)return Math.hypot(x-p.x,z-p.z)
  const dx=x-p.x,dz=z-p.z
  return Math.hypot(Math.max(p.r[0]-dx,0,dx-p.r[1]),Math.max(p.r[2]-dz,0,dz-p.r[3]))
}
