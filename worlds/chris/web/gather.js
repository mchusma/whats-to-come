import * as T from './vendor/three.js'
import {daylight} from './daylight.js'
import {kinds,older,solidUniforms} from './surfaces.js'

// A row of shops is a few hundred small pieces in thirty shapes and twenty
// materials, and every pairing is a draw call. gather(root) pours the small
// batches of still scenery into one mesh. Each corner carries what the shader
// asks an instance for, so the picture stays the same.
const most=30000
const attributes='attribute vec3 pieceAt;attribute vec4 pieceBox,pieceWay;\n'
const names=Object.keys(kinds).filter(k=>!['leaf','palm','canvas'].includes(k))
const numbers=names.map(solidUniforms)
// Every number a kind has, four to a texel, one row for each kind. Breeze is
// for leaves and cloth, which stay as they are.
const slots=Object.entries(numbers[0]).flatMap(([name,{value}])=>value?.isTexture||name==='breeze'?[]:
  typeof value==='number'?[[name]]:['x','y','z','w'].filter(c=>c in value).map(c=>[name,c]))
const wide=Math.ceil(slots.length/4),page=new T.DataTexture(new Float32Array(wide*4*names.length),wide,names.length,T.RGBAFormat,T.FloatType)
let settled=false
// The photographs arrive later and bring their own scale and average.
function turnPage(){
  if(settled)return
  const ready=numbers.some(u=>u.pages?.value>0)
  if(ready||!page.version){
    numbers.forEach((u,j)=>slots.forEach(([name,c],i)=>{const {value}=u[name];page.image.data[j*wide*4+i]=c?value[c]:value}))
    page.needsUpdate=true
  }
  settled=ready
}
const loads='ivec2 row=ivec2(0,int(pieceShift.w+.5));vec4 cell;'+Array.from({length:wide},(_,j)=>
  `cell=texelFetch(kindPage,ivec2(${j},row.y),0);`+slots.slice(j*4,j*4+4).map(([name,c],i)=>`${name}${c?'.'+c:''}=cell.${'xyzw'[i]};`).join('')).join('')
const own=new Set(slots.map(([name])=>name)),place='#include <project_vertex>'
// Read from each corner what an instance would have told.
function recall(shader){
  const {vertexShader}=shader
  if(!vertexShader.includes(place)||!/pieceFace=[^;]+;/.test(vertexShader))return false
  shader.vertexShader=attributes+vertexShader.replace(/pieceFace=[^;]+;/,m=>m+`
    pieceSize*=pieceBox.xyz;
    pieceSpot=pieceAt*pieceSize;
    pieceShift=vec4(fract(pieceBox.w*vec3(.618,.755,.5698))*31.,floor(pieceWay.w*255.+.5));
    pieceFace=vec4(pieceWay.xyz,0.);`)
  return true
}
// Leaves and cloth sway by how far a corner is from the middle of its piece.
function bend(shader){
  const swing='dot(position,position)'
  if(!shader.vertexShader.includes(swing)||!recall(shader))return false
  shader.vertexShader=shader.vertexShader.replaceAll(swing,'dot(pieceAt,pieceAt)')
  return true
}
// Give the shared solid shader its numbers per piece. Returns false when the
// shader has changed shape, and then nothing is gathered.
function mix(shader){
  let found=0
  const start=/void main\(\)\s*\{/
  shader.fragmentShader=shader.fragmentShader.replace(/uniform (float|vec[234]) ([\w, ]+);/g,(line,type,list)=>{
    const [mine,rest]=[true,false].map(want=>list.split(',').map(n=>n.trim()).filter(n=>own.has(n)===want))
    found+=mine.length
    return (mine.length?type+' '+mine.join()+';':'')+(rest.length?'uniform '+type+' '+rest.join()+';':'')
  }).replace(start,m=>m+loads)
  shader.fragmentShader='uniform highp sampler2D kindPage;\n'+shader.fragmentShader
  shader.uniforms.kindPage={value:page}
  return found===own.size&&recall(shader)
}
const looks=new Map()
function look(key,again){
  if(looks.has(key))return looks.get(key)
  let material=null
  if(key==='glow')material=new T.MeshBasicMaterial({vertexColors:true})
  else{
    material=again?again():daylight('paint')
    const base=material.onBeforeCompile,change=again?bend:mix,old=material.customProgramCacheKey()
    const trial={uniforms:{},vertexShader:'void main() {'+place+'}',fragmentShader:'void main() {#include <color_fragment>}'}
    try{base(trial);if(!change(trial))throw Error('it has other parts now')}
    catch(e){console.warn('Pieces are drawn one by one, because the surface shader changed:',e.message);looks.set(key,null);return null}
    material.vertexColors=true
    if(!again)material.side=key==='sheet'?T.DoubleSide:T.FrontSide
    material.customProgramCacheKey=()=>old+' gathered'
    material.onBeforeCompile=shader=>{base(shader);change(shader)}
  }
  looks.set(key,material)
  return material
}
const kindOf=mesh=>{const k=mesh.userData.kind;return names.indexOf(older[k]??k)}

const matrix=new T.Matrix4(),each=new T.Matrix4(),white=new T.Color(1,1,1)
// One mesh from many batches: [geometry, batch] pairs, low pieces first.
function pour(batches,shapes,lit,pictured){
  let corners=0,sides=0
  batches.forEach((b,i)=>{const g=shapes[i];corners+=g.attributes.position.count*b.n;sides+=(g.index?.count??g.attributes.position.count)*b.n})
  const at=new Float32Array(corners*3),way=new Int16Array(corners*4),dye=new Float32Array(corners*3)
  const spot=lit?null:new Float32Array(corners*3),box=lit?null:new Float32Array(corners*4),face=lit?null:new Uint8Array(corners*4)
  const pick=pictured?new Float32Array(corners*2):null
  const index=corners>65535?new Uint32Array(sides):new Uint16Array(sides)
  let c=0,k=0,low=0
  for(let pass=0;pass<2;pass++){
    batches.forEach((b,j)=>{
      const g=shapes[j],p=g.attributes.position.array,n=g.attributes.normal.array,own=b.painted&&g.attributes.color?.array,uv=pictured&&g.attributes.uv.array
      const count=g.attributes.position.count,ix=g.index?.array,m=ix?.length??count
      for(let i=pass?b.low:0;i<(pass?b.n:b.low);i++){
        const o=i*16,e=b.at,[a0,a1,a2,,b0,b1,b2,,c0,c1,c2,,x,y,z]=e.subarray(o,o+16)
        const aa=a0*a0+a1*a1+a2*a2,bb=b0*b0+b1*b1+b2*b2,cc=c0*c0+c1*c1+c2*c2
        const sx=Math.sqrt(aa),sy=Math.sqrt(bb),sz=Math.sqrt(cc)
        const r=b.dye[i*3],q=b.dye[i*3+1],s=b.dye[i*3+2],first=c
        for(let v=0;v<count;v++,c++){
          const u=p[v*3],w=p[v*3+1],t=p[v*3+2]
          at[c*3]=a0*u+b0*w+c0*t+x;at[c*3+1]=a1*u+b1*w+c1*t+y;at[c*3+2]=a2*u+b2*w+c2*t+z
          const nx=n[v*3],ny=n[v*3+1],nz=n[v*3+2]
          let fx=a0*nx/aa+b0*ny/bb+c0*nz/cc,fy=a1*nx/aa+b1*ny/bb+c1*nz/cc,fz=a2*nx/aa+b2*ny/bb+c2*nz/cc
          let l=32767/(Math.hypot(fx,fy,fz)||1)
          way[c*4]=fx*l;way[c*4+1]=fy*l;way[c*4+2]=fz*l
          dye[c*3]=own?r*own[v*3]:r;dye[c*3+1]=own?q*own[v*3+1]:q;dye[c*3+2]=own?s*own[v*3+2]:s
          if(lit)continue
          if(uv){pick[c*2]=uv[v*2];pick[c*2+1]=uv[v*2+1]}
          spot[c*3]=u;spot[c*3+1]=w;spot[c*3+2]=t
          box[c*4]=sx;box[c*4+1]=sy;box[c*4+2]=sz;box[c*4+3]=i+1
          fx=Math.abs(nx/Math.max(sx,1e-4));fy=Math.abs(ny/Math.max(sy,1e-4));fz=Math.abs(nz/Math.max(sz,1e-4));l=255/(Math.hypot(fx,fy,fz)||1)
          face[c*4]=fx*l+.5;face[c*4+1]=fy*l+.5;face[c*4+2]=fz*l+.5;face[c*4+3]=b.kind
        }
        for(let f=0;f<m;f++)index[k++]=first+(ix?ix[f]:f)
      }
    })
    if(!pass)low=k
  }
  const g=new T.BufferGeometry()
  const put=(name,data,size,unit)=>g.setAttribute(name,new T.BufferAttribute(data,size,unit))
  put('position',at,3);put('normal',way,4,true);put('color',dye,3)
  if(!lit){put('pieceAt',spot,3);put('pieceBox',box,4);put('pieceWay',face,4,true)}
  if(pictured)put('uv',pick,2)
  g.setIndex(new T.BufferAttribute(index,1));g.computeBoundingSphere()
  g.userData.low=low
  return g
}

// root holds model() groups that never move on their own. Batches too large
// to copy stay instanced, and so does anything with its own shader.
export function gather(root,limit=most){
  root.updateMatrixWorld(true)
  const back=root.matrixWorld.clone().invert(),sets=new Map()
  root.traverse(m=>{
    const {shapeAt,kind,again,ground}=m.userData
    if(!m.isInstancedMesh||!shapeAt||!kind||m.userData.loose)return
    const lit=kind==='glow',id=lit||again?0:kindOf(m)
    if(id<0||!m.count||m.geometry.attributes.position.count*m.count>limit)return
    const key=[again?kind:lit?'glow':m.material.side===T.DoubleSide?'sheet':'solid',m.castShadow,m.receiveShadow,m.layers.mask].join()
    if(!sets.has(key))sets.set(key,[])
    const n=m.instanceMatrix.count,at=new Float32Array(n*16),dye=new Float32Array(n*3)
    matrix.multiplyMatrices(back,m.matrixWorld)
    for(let i=0;i<n;i++){
      m.getMatrixAt(i,each);each.premultiply(matrix).toArray(at,i*16)
      if(m.instanceColor)dye.set(m.instanceColor.array.subarray(i*3,i*3+3),i*3);else white.toArray(dye,i*3)
    }
    sets.get(key).push({mesh:m,n,at,dye,kind:id,low:ground??n,shapeAt,painted:m.material.vertexColors||lit})
  })
  for(const [key,batches] of sets){
    if(batches.length<2)continue
    const like=batches[0].mesh,{again}=like.userData,pictured=!!like.customDepthMaterial
    const lit=key.startsWith('glow'),material=look(key.split(',')[0],again)
    if(!material)continue
    const made=new Map(),shapes=d=>batches.map(b=>b.shapeAt(d))
    const cut=batches.some(b=>b.mesh.userData.ground!==undefined)
    // The first ring that gives every batch its own right shape.
    const rings=[0,12,18,24,32,44,62,85,106,125,1e9]
    let ring=-1,opened=false
    const mesh=new T.Mesh(new T.BufferGeometry(),material),mark=mesh.userData
    function refine(distance){
      let next=rings.findIndex((r,i)=>distance<rings[i+1]);if(next<0)next=rings.length-2
      if(next===ring||next>ring&&ring>=0&&distance<rings[next]*1.06)return
      ring=next
      const list=shapes(ring?rings[ring]*.65+Math.min(rings[ring+1],150)*.35:0),name=list.map(g=>g.id).join()
      if(!made.has(name))made.set(name,pour(batches,list,lit,pictured))
      mesh.geometry=made.get(name);open()
    }
    function open(){mesh.geometry.setDrawRange(0,opened?mesh.geometry.userData.low:Infinity)}
    mark.gathered=true;mark.form='gathered';mark.refine=refine
    if(cut)mark.open=now=>{opened=now;open()}
    mark.drop=()=>{for(const g of made.values())g.dispose();made.clear()}
    mark.disposeGeometry=true
    mesh.matrixAutoUpdate=false;mesh.castShadow=like.castShadow;mesh.receiveShadow=like.receiveShadow;mesh.layers.mask=like.layers.mask
    if(pictured)mesh.customDepthMaterial=like.customDepthMaterial
    const spot=new T.Vector3()
    let wait=1
    mesh.onBeforeRender=(renderer,scene,camera)=>{
      turnPage()
      if(mark.managed||--wait>0)return
      wait=20
      let near=Infinity
      for(const b of batches)for(let i=0;i<b.n;i++){
        spot.set(b.at[i*16+12],b.at[i*16+13],b.at[i*16+14]).applyMatrix4(mesh.matrixWorld)
        near=Math.min(near,spot.distanceToSquared(camera.position))
      }
      refine(Math.sqrt(near))
    }
    refine(0)
    root.add(mesh)
    for(const b of batches){b.mesh.removeFromParent();b.mesh.dispose();b.mesh=null}
  }
  return root
}
