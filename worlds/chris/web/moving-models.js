import * as T from './vendor/three.js'
import {model} from './models.js'

// Like model(), with one reusable transform per moving object. The shared
// geometry is uploaded once and the instance buffers move as a single batch.
export function movingModels(objects,paint){
  const owners=new Map()
  function own(key,matrix){
    if(!owners.has(key))owners.set(key,[])
    owners.get(key).push(matrix)
  }
  const group=model((put,beam)=>{
    for(const [i,object] of objects.entries()){
      const matrix=object.transform=new T.Matrix4()
      const p=(type,col,...params)=>{
        own(type+(col[0]==='!'?'!':''),matrix)
        put(type,col,...params)
      }
      const b=(col,...params)=>{
        own(col[0]==='!'?'cyl!':'cyl',matrix)
        beam(col,...params)
      }
      paint(object,i,p,b)
    }
  })
  const groups=group.children.map(mesh=>{
    mesh.frustumCulled=false;mesh.castShadow=false;mesh.userData.loose=true
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    const bases=owners.get(mesh.userData.batchId)
    const local=Array.from({length:mesh.count},(_,j)=>{
      const matrix=new T.Matrix4()
      mesh.getMatrixAt(j,matrix)
      return matrix
    })
    return {mesh,bases,local}
  })
  const tmp=new T.Matrix4()
  function update(){
    for(const {mesh,bases,local} of groups){
      for(let j=0;j<local.length;j++)mesh.setMatrixAt(j,tmp.multiplyMatrices(bases[j],local[j]))
      mesh.instanceMatrix.needsUpdate=true
    }
  }
  return {group,update}
}

// Hand-rolled clay for shapes that carry their own shaders: fat rolls and
// pinched buds, collected into one smooth mesh with a dye per piece.
export function clayRolls(){
  const at=[],dye=[],part=[],faces=[],c=new T.Color()
  const t=new T.Vector3(),u=new T.Vector3(),v=new T.Vector3(),side=new T.Vector3()
  // rows: [x,y,z, radius along wide, radius across it, dye]
  function roll(rows,piece=0,sides=8,wide=[0,0,1]){
    side.set(...wide)
    for(const [j,[x,y,z,a,b,tone]] of rows.entries()){
      const p=rows[Math.max(0,j-1)],q=rows[Math.min(rows.length-1,j+1)]
      t.set(q[0]-p[0],q[1]-p[1],q[2]-p[2]).normalize()
      v.crossVectors(t,side).normalize();u.crossVectors(v,t)
      c.set(tone)
      for(let k=0;k<sides;k++){
        const f=k/sides*Math.PI*2,i=part.length
        const m=a*Math.cos(f),n=b*Math.sin(f)
        at.push(x+u.x*m+v.x*n,y+u.y*m+v.y*n,z+u.z*m+v.z*n)
        dye.push(c.r,c.g,c.b);part.push(piece)
        if(!j)continue
        const next=k===sides-1?i+1-sides:i+1
        faces.push(i-sides,next-sides,i,next-sides,next,i)
      }
    }
  }
  // An egg from one point to another. Taper fattens the far end.
  function bud(from,to,a,b,tone,{piece=0,sides=8,rings=6,taper=0,bow=[0,0,0],wide,tip=tone}={}){
    roll(Array.from({length:rings+1},(_,j)=>{
      const f=.5-.5*Math.cos(j/rings*Math.PI),r=Math.sin(j/rings*Math.PI)*(1+taper*(2*f-1))+.002
      const arch=4*f*(1-f)
      return [...from.map((q,i)=>q+(to[i]-q)*f+bow[i]*arch),a*r,b*r,f>.7?tip:tone]
    }),piece,sides,wide)
  }
  function geometry(){
    const g=new T.BufferGeometry()
    for(const [name,data,n] of [['position',at,3],['dye',dye,3],['part',part,1]])
      g.setAttribute(name,new T.Float32BufferAttribute(data,n))
    g.setIndex(faces);g.computeVertexNormals()
    return g
  }
  return {roll,bud,geometry}
}
