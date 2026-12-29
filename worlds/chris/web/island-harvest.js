// Runs inside a hidden frame. It lets one land's build.js build for real, then
// boils what it made down to one small colored model for the island map.
// Nothing a land does in here can reach the game.
import * as T from './vendor/three.js'
import {landHost} from './land-host.js'
import {findPlaces} from './region.js'
import {landGround,point} from './land-ground.js'
import {groundKind,grounds,waterMaterial} from './land-terrain.js'

// A whole city may use more than an open field.
const most=8000,city=16000,least=1.5,treeLimit=220,bedLimit=420
let rested=performance.now()
// Hand the page a moment every few milliseconds.
const rest=async()=>{if(performance.now()-rested<7)return;await new Promise(r=>setTimeout(r));rested=performance.now()}

const pictures=new Map()
function average(map){
  if(pictures.has(map))return pictures.get(map)
  let c=null
  try{
    const canvas=document.createElement('canvas');canvas.width=canvas.height=8
    const pen=canvas.getContext('2d');pen.drawImage(map.image,0,0,8,8)
    const d=pen.getImageData(0,0,8,8).data;let r=0,g=0,b=0,a=0
    for(let i=0;i<d.length;i+=4){const k=d[i+3];r+=d[i]*k;g+=d[i+1]*k;b+=d[i+2]*k;a+=k}
    if(a)c=new T.Color().setRGB(r/a/255,g/a/255,b/a/255,T.SRGBColorSpace)
  }catch{}
  pictures.set(map,c)
  return c
}
// The plain color of a material and how much it shines at night. Null when
// there is nothing solid to see.
function look(material){
  if(!material?.visible||material.colorWrite===false||material.blending===T.AdditiveBlending)return null
  if(material===waterMaterial())return {color:new T.Color('#3c7f80'),glow:0,own:true}
  if(material.transparent&&material.opacity<.35)return null
  const color=new T.Color('#ffffff')
  if(material.isShaderMaterial){
    const from=Object.values(material.uniforms).find(u=>u?.value?.isColor)
    color.set(from?.value??'#9fb6b4')
  }else if(material.color)color.copy(material.color)
  const seen=material.map&&!leafy(material)&&average(material.map)
  if(seen)color.multiply(seen)
  let glow=material.isMeshBasicMaterial?.8:0
  if(material.emissive&&material.emissiveIntensity){
    const e=material.emissive
    glow=Math.max(glow,Math.min(1,Math.max(e.r,e.g,e.b)*material.emissiveIntensity))
    if(glow)color.lerp(e,glow*.5)
  }
  return {color,glow,pane:/glass|apartment|curved/.test(key(material))}
}
// Panes mirror the sky, whatever color their frames are. Solar cells are the
// very dark or blue ones.
const sky=new T.Color('#a5ced6'),cells=new T.Color('#2b4f8e')
const key=m=>{try{return String(m.customProgramCacheKey?.()??'')}catch{return ''}}
const leafy=m=>/plant|thin|foliage|greenery/.test(key(m))

export async function harvest(id){
  await findPlaces(id)
  const scene=new T.Scene(),root=new T.Group()
  scene.add(root)
  const [x,y]=point(0,14)
  let ground={}
  const host=landHost({id:id==='brooke'?'newport':id,root,s:{minutes:900},hero:{x,y},notify(){},save(){},change(){},quiet:true,ownGround:id!=='brooke',terrain:o=>{ground=o??{}}})
  host.ground=landGround()
  await host.open()
  // A few frames, so things that take their place while moving are there. A
  // land may only plant what the camera sees, so it is shown one high above.
  const eye=new T.PerspectiveCamera(80,1,.1,500)
  eye.position.set(0,150,1);eye.lookAt(0,0,0);eye.updateMatrixWorld(true)
  for(let i=0;i<4;i++){
    scene.updateMatrixWorld(true)
    root.traverse(o=>{if(o.onBeforeRender!==T.Object3D.prototype.onBeforeRender)try{o.onBeforeRender(null,scene,eye,o.geometry,o.material,null)}catch{}})
    host.tick(1/30,true)
  }
  host.settle()
  scene.updateMatrixWorld(true)
  const out=await boil([root,host.planted])
  const kind=groundKind(ground.kind)
  let tone=new T.Color(grounds[kind].color)
  if(ground.color!==undefined)try{tone.set(ground.color)}catch{}
  return {...out,ground:Object.keys(ground).length?tone.getHexString():null,error:host.error?String(host.error.message??host.error):null}
}

async function boil(roots){
  const pieces=[],small=[],trees=[],hanging=new Map()
  const box=new T.Box3(),size=new T.Vector3(),at=new T.Vector3(),tint=new T.Color(),matrix=new T.Matrix4()
  function* meshes(o){
    if(!o.visible)return
    if(o.isLOD){const last=o.levels.at(-1)?.object;if(last){last.visible=true;yield* meshes(last)}return}
    if(o.isMesh)yield o
    for(const child of o.children)yield* meshes(child)
  }
  for(const root of roots)for(const mesh of meshes(root)){
    const g=mesh.geometry,p=g?.attributes?.position
    if(!p||g.isInstancedBufferGeometry||g.drawRange.count===0)continue
    const materials=[mesh.material].flat(),looks=materials.map(look)
    if(!looks.some(Boolean))continue
    if(!g.boundingBox)g.computeBoundingBox()
    const leaf=mesh.isInstancedMesh&&leafy(materials[0]),count=mesh.isInstancedMesh?mesh.count:1
    for(let i=0;i<count;i++){
      if(i%200===0)await rest()
      if(mesh.isInstancedMesh){mesh.getMatrixAt(i,matrix);matrix.premultiply(mesh.matrixWorld)}
      else matrix.copy(mesh.matrixWorld)
      box.copy(g.boundingBox).applyMatrix4(matrix).getSize(size)
      const big=Math.max(size.x,size.y,size.z)
      if(!(big>.05)||big>185||box.max.y<-.5)continue
      box.getCenter(at)
      // Anything past the edge is scenery, and belongs to someone else's slice.
      if(Math.hypot(at.x,at.z)>80)continue
      if(mesh.instanceColor)mesh.getColorAt(i,tint);else tint.set('#ffffff')
      if(leaf){
        const e=matrix.elements,foot=Math.min(box.min.y,Math.max(0,e[13])),h=box.max.y-foot,w=(size.x+size.z)/2
        if(h>=2&&p.count>40)trees.push([h/w>1.9?'pine':(box.min.y-foot)/h>.55?'palm':w>h*1.5?h>2.5?'acacia':'bush':'oak',at.x,foot,at.z,w,h,tint.clone().multiply(looks[0]?.color??tint)])
        else if(at.y>2.4){
          // Gardens on terraces and roofs: one bush stands for all in three metres.
          const k=[at.x,at.y,at.z].map(n=>Math.round(n/3)).join(),b=hanging.get(k)??[0,0,0,0,0,new T.Color(0)]
          const a=Math.min(big,2)**2
          b[0]+=at.x*a;b[1]+=foot*a;b[2]+=at.z*a;b[3]+=a;b[4]++;b[5].add(tint.multiply(looks[0]?.color??tint).multiplyScalar(a));hanging.set(k,b)
        }
        continue
      }
      const piece={mesh,matrix:matrix.clone(),tint:tint.clone(),looks,big,x:at.x,y:at.y,z:at.z,low:box.min.y,high:box.max.y}
      ;(big<least?small:pieces).push(piece)
    }
  }
  // A wall of little blocks matters. A lone lantern does not. Small things
  // stay only where they pile up into something big.
  const cells=new Map(),cellOf=(x,y,z)=>x*4194304+y*2048+z
  for(const s of small){
    const k=cellOf(Math.floor(s.x/1.2)+512,Math.floor(s.y/1.2)+512,Math.floor(s.z/1.2)+512)
    if(!cells.has(k))cells.set(k,[]);cells.get(k).push(s)
  }
  const been=new Set()
  for(const k of cells.keys()){
    if(been.has(k))continue
    been.add(k)
    const heap=[k],all=[]
    let low=Infinity,high=-Infinity
    while(heap.length){
      const c=heap.pop()
      for(const s of cells.get(c)){all.push(s);low=Math.min(low,s.low);high=Math.max(high,s.high)}
      for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(let m=-1;m<2;m++){
        const n=c+cellOf(i,j,m)
        if(cells.has(n)&&!been.has(n)){been.add(n);heap.push(n)}
      }
    }
    await rest()
    if(high-low>=least)for(const s of all)pieces.push(s)
  }
  // The floor of a land may be coarse. What stands up keeps more of its shape.
  const all=await outside(await gather(pieces)),low=[],high=[]
  for(let t=0;t<all.tone.length/4;t++)(Math.max(all.at[t*9+1],all.at[t*9+4],all.at[t*9+7])<1.6?low:high).push(t)
  const limit=pieces.length>1500?city:most
  const floor=await shrink(pick(all,low),low.length>limit/4?.8:.45,limit/4),tops=await shrink(pick(all,high),
    .45,limit-floor.tone.length/4)
  trees.sort((a,b)=>b[5]-a[5])
  const beds=[...hanging.values()].filter(b=>b[3]>1.2).sort((a,b)=>b[3]-a[3]).slice(0,bedLimit)
    .map(([x,y,z,a,,c])=>['bush',x/a,y/a,z/a,Math.min(3.6,1.1+Math.sqrt(a)*.5),Math.min(2.2,.9+Math.sqrt(a)*.25),c.multiplyScalar(1/a)])
  return {cell:[floor.cell,tops.cell,low.length,high.length],at:join(floor.at,tops.at),tone:join(floor.tone,tops.tone),trees:[...trees.slice(0,treeLimit),...beds].map(([kind,x,y,z,w,h,c])=>[kind,x,y,z,w,h,'#'+c.getHexString()]),pieces:pieces.length}
}
// Every triangle of every piece: nine numbers for the corners, four for the color.
async function gather(pieces){
  let n=0,at=new Float32Array(9e4),tone=new Float32Array(4e4)
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
  for(const {mesh,matrix,tint,looks} of pieces){
    const g=mesh.geometry,p=g.attributes.position,index=g.index,dye=g.attributes.color
    const from=g.drawRange.start,to=Math.min(index?index.count:p.count,from+g.drawRange.count)
    const groups=Array.isArray(mesh.material)?g.groups:null
    for(let i=from;i+2<to;i+=3){
      const m=groups?groups.find(r=>i>=r.start&&i<r.start+r.count)?.materialIndex??0:0,k=looks[m]
      if(!k)continue
      if(at.length<(n+1)*9){
        const more=new Float32Array(at.length*2),also=new Float32Array(tone.length*2)
        more.set(at);also.set(tone);at=more;tone=also
      }
      const [q,r,s]=index?[index.getX(i),index.getX(i+1),index.getX(i+2)]:[i,i+1,i+2]
      a.fromBufferAttribute(p,q).applyMatrix4(matrix).toArray(at,n*9)
      b.fromBufferAttribute(p,r).applyMatrix4(matrix).toArray(at,n*9+3)
      c.fromBufferAttribute(p,s).applyMatrix4(matrix).toArray(at,n*9+6)
      let u=k.color.r*tint.r,v=k.color.g*tint.g,w=k.color.b*tint.b
      const material=looks.length>1?mesh.material[m]:[mesh.material].flat()[0]
      if(dye&&!k.own&&(material.vertexColors||material.isShaderMaterial)){
        u*=(dye.getX(q)+dye.getX(r)+dye.getX(s))/3;v*=(dye.getY(q)+dye.getY(r)+dye.getY(s))/3;w*=(dye.getZ(q)+dye.getZ(r)+dye.getZ(s))/3
      }
      let glow=k.glow
      if(k.pane){
        const dark=u*.3+v*.59+w*.11<.035||w>u*2.2,to=dark?cells:sky,f=dark?.75:.6
        u+=(to.r-u)*f;v+=(to.g-v)*f;w+=(to.b-w)*f;if(!dark)glow=Math.max(glow,.35)
      }
      tone.set([u,v,w,glow],n*4);n++
      if(n%2000===0)await rest()
    }
  }
  return {at:at.subarray(0,n*9),tone:tone.subarray(0,n*4)}
}
// Keep only the triangles that can be seen from the air, and note how much of
// each one shows. Rooms, stairs and backs of walls all go.
async function outside(soup){
  const {at,tone}=soup,n=tone.length/4,side=720,scale=side/200,seen=new Uint32Array(n)
  const depth=new Float32Array(side*side),who=new Int32Array(side*side),q=new Float32Array(9)
  // Rails, wires and frames are thinner than anything that shows on the map.
  const thin=new Uint8Array(n)
  if(n>60000)for(let t=0;t<n;t++){
    const k=t*9,e=[0,3,6].map(i=>{const j=(i+3)%9;return Math.hypot(at[k+i]-at[k+j],at[k+i+1]-at[k+j+1],at[k+i+2]-at[k+j+2])})
    const [a,b,c]=e,h=(a+b+c)/2,long=Math.max(a,b,c)
    thin[t]=2*Math.sqrt(Math.max(0,h*(h-a)*(h-b)*(h-c)))/long<.22?1:0
    if(t%3000===0)await rest()
  }
  for(let v=0;v<9;v++){
    const yaw=v*Math.PI/4,up=v===8?1.57:.62,c=Math.cos(yaw),s=Math.sin(yaw),e=Math.cos(up),f=Math.sin(up)
    depth.fill(-Infinity);who.fill(-1)
    for(let t=0;t<n;t++){
      if(t%3000===0)await rest()
      if(thin[t])continue
      for(let k=0;k<9;k+=3){
        const x=at[t*9+k],y=at[t*9+k+1],z=at[t*9+k+2],w=x*s+z*c
        q[k]=(x*c-z*s)*scale+side/2;q[k+1]=(y*e-w*f)*scale+side/2;q[k+2]=w*e+y*f
      }
      const [ax,ay,az,bx,by,bz,cx,cy,cz]=q
      const mark=(x,y,d)=>{if(x<0||y<0||x>=side||y>=side)return;const i=y*side+x;if(d>depth[i]){depth[i]=d;who[i]=t}}
      const area=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax)
      if(Math.abs(area)<1.5){mark(Math.floor((ax+bx+cx)/3),Math.floor((ay+by+cy)/3),(az+bz+cz)/3);continue}
      const x1=Math.min(side-1,Math.floor(Math.max(ax,bx,cx))),y1=Math.min(side-1,Math.floor(Math.max(ay,by,cy)))
      for(let y=Math.max(0,Math.floor(Math.min(ay,by,cy)));y<=y1;y++)for(let x=Math.max(0,Math.floor(Math.min(ax,bx,cx)));x<=x1;x++){
        const X=x+.5,Y=y+.5,g=((X-ax)*(cy-ay)-(Y-ay)*(cx-ax))/area,h=((bx-ax)*(Y-ay)-(by-ay)*(X-ax))/area
        if(g>=0&&h>=0&&g+h<=1)mark(x,y,az+g*(bz-az)+h*(cz-az))
      }
    }
    for(const t of who)if(t>=0)seen[t]++
  }
  const list=[];for(let t=0;t<n;t++)if(seen[t])list.push(t)
  return pick({at,tone,seen},list)
}
const join=(a,b)=>{const c=new Float32Array(a.length+b.length);c.set(a);c.set(b,a.length);return c}
function pick({at,tone,seen},list){
  const out={at:new Float32Array(list.length*9),tone:new Float32Array(list.length*4),seen:Float32Array.from(list,t=>seen[t])}
  list.forEach((t,i)=>{out.at.set(at.subarray(t*9,t*9+9),i*9);out.tone.set(tone.subarray(t*4,t*4+4),i*4)})
  return out
}
async function shrink(soup,cell,limit){
  for(let i=0;;i++){
    const next=await cluster(soup,cell)
    if(next.tone.length/4<=limit||i>18)return {...next,cell}
    cell*=1.18
  }
}
// Snap corners that share a small cube of space to one point, then drop the
// triangles that fell flat and the ones that are there twice.
async function cluster({at,tone,seen:shows},cell){
  const ids=new Map(),n=at.length/3,where=new Uint32Array(n),sum=[]
  for(let i=0;i<n;i++){
    const x=at[i*3],y=at[i*3+1],z=at[i*3+2]
    const k=(Math.floor(x/cell)+1024)*4194304+(Math.floor(y/cell)+1024)*2048+Math.floor(z/cell)+1024
    let j=ids.get(k)
    if(j===undefined){j=ids.size;ids.set(k,j);sum.push(0,0,0,0)}
    where[i]=j;sum[j*4]+=x;sum[j*4+1]+=y;sum[j*4+2]+=z;sum[j*4+3]++
    if(i%6000===0)await rest()
  }
  const total=ids.size,seen=new Map(),corners=[],tones=[],weights=[]
  for(let t=0;t<n/3;t++){
    const a=where[t*3],b=where[t*3+1],c=where[t*3+2]
    if(a===b||b===c||a===c)continue
    const low=Math.min(a,b,c),high=Math.max(a,b,c),k=(low*total+(a+b+c-low-high))*total+high
    const was=seen.get(k),w=shows[t]
    // Pieces that land on the same spot mix, by how much each one showed.
    if(was!==undefined){
      const sum=weights[was]+w;for(let i=0;i<4;i++)tones[was*4+i]+=(tone[t*4+i]-tones[was*4+i])*w/sum
      weights[was]=sum;continue
    }
    seen.set(k,weights.length);weights.push(w)
    for(const j of [a,b,c])corners.push(sum[j*4]/sum[j*4+3],sum[j*4+1]/sum[j*4+3],sum[j*4+2]/sum[j*4+3])
    tones.push(tone[t*4],tone[t*4+1],tone[t*4+2],tone[t*4+3])
    if(t%4000===0)await rest()
  }
  return {at:new Float32Array(corners),tone:new Float32Array(tones)}
}
