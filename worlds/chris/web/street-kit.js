// Street furniture made of real parts. STREET.md in the tools folder lists it all.
//   const s=street([['bench',4,0,-10,0],['lampHarbor',7,0,-10],[bicycle({basket:true}),8,0,-9,.3,1,'#c8553d']])
//   scene.add(s); then every frame: s.update(camera,seconds)
import {lend} from './models.js'
import {evening,surface,daylight,shadowMaterial,spillMaterial} from './daylight.js'
import {form,stir} from './street-kit-forms.js'
import {pond} from './water.js'
import {pieces} from './street-kit-pieces.js'
import * as T from './vendor/three.js'
export * from './street-kit-pieces.js'

// Bare three.js materials for the few things that are not a surface.
const water=new T.MeshLambertMaterial({color:'#dff2f4',transparent:true,opacity:.6,depthWrite:false})
const flame=new T.MeshBasicMaterial({transparent:true,opacity:.62,depthWrite:false,blending:T.AdditiveBlending})
const screen=new T.MeshBasicMaterial()
const pane=new T.MeshStandardMaterial({transparent:true,opacity:.2,roughness:.05,metalness:.2,depthWrite:false})
const gloss=new T.MeshStandardMaterial({roughness:.08})
const special={pane,gloss,shade:shadowMaterial,spill:spillMaterial,water,flame,screen}
const flat=new Set(['shade','spill','water','flame','screen','lamp','glass','pane'])
const halo=(size)=>new T.PointsMaterial({size,map:shadowMaterial.map,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false})
const halos=[halo(.62),halo(2.6)]

const defaults=new Map()
export function piece(name){
  if(typeof name!=='string')return name
  if(!pieces[name])throw Error('street kit has no piece called '+name)
  if(!defaults.has(name))defaults.set(name,pieces[name]())
  return defaults.get(name)
}

// All painted words of a street share one picture.
function signs(labels){
  const wide=2048,cells=[]
  let x=0,y=0,row=0
  const sorted=[...new Map(labels.map(l=>[l.key,l])).values()].map(l=>{
    // Crisp up close: about 420 dots a metre.
    const k=min(420,1000/l.w,1000/l.h)
    return {l,w:Math.ceil(l.w*k),h:Math.ceil(l.h*k)}
  }).sort((a,b)=>b.h-a.h)
  for(const c of sorted){
    if(x+c.w+4>wide){x=0;y+=row+4;row=0}
    c.x=x;c.y=y;x+=c.w+4;row=Math.max(row,c.h);cells.push(c)
  }
  const canvas=document.createElement('canvas')
  canvas.width=wide;canvas.height=2**Math.ceil(Math.log2(Math.max(64,y+row)))
  const g=canvas.getContext('2d')
  const texture=new T.CanvasTexture(canvas)
  texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=8
  function paint(){
    for(const c of cells){
      g.save();g.beginPath();g.rect(c.x,c.y,c.w,c.h);g.clip();g.translate(c.x,c.y)
      c.l.draw(g,c.w,c.h);g.restore()
    }
    texture.needsUpdate=true
  }
  paint()
  document.fonts?.load('600 40px Outfit').then(paint,()=>{})
  const cell=new Map(cells.map(c=>[c.l.key,c]))
  const position=[],normal=[],uv=[],index=[],v=new T.Vector3()
  labels.forEach((l,i)=>{
    const c=cell.get(l.key),n=new T.Vector3(0,0,1).transformDirection(l.matrix)
    for(const [a,b] of [[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]]){
      v.set(a,b,0).applyMatrix4(l.matrix)
      position.push(v.x,v.y,v.z);normal.push(n.x,n.y,n.z)
      uv.push((c.x+(a+.5)*c.w)/wide,1-(c.y+(.5-b)*c.h)/canvas.height)
    }
    index.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3)
  })
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(position,3))
  geometry.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geometry.setIndex(new T.Uint32BufferAttribute(index,1))
  const material=daylight('paint')
  material.map=texture
  const mesh=new T.Mesh(geometry,material)
  mesh.receiveShadow=true
  mesh.userData.disposeGeometry=mesh.userData.disposeMaterial=true
  return mesh
}
const min=Math.min
const at=new T.Matrix4(),one=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),size=new T.Vector3(),where=new T.Vector3(),tone=new T.Color()
const stand=(x,y,z,turn,scale,pitch=0,roll=0)=>at.compose(where.set(x,y,z),q.setFromEuler(e.set(pitch,turn,roll,'YXZ')),size.setScalar(scale))

// Every part of every piece goes into one list per shape and material. When
// the camera has moved a few steps the lists are packed again with full
// pieces near by, plain ones farther off and nothing beyond that.
export function street(placements,{near=34,fine=14,reach=170,shadows=true}={}){
  const group=new T.Group(),lists=new Map(),spots=[],labels=[],seats=[],solids=[],lights=[[],[]],ponds=[]
  for(const [i,[what,x,y=0,z,turn=0,scale=1,tint]] of placements.entries()){
    const d=piece(what),s={x,y,z,turn,scale,d,ring:-1,items:[],reach:d.landmark?Infinity:reach*scale,grow:Math.max(1,d.size.h/2.6)*scale}
    spots.push(s)
    const m=stand(x,y,z,turn,scale).clone()
    for(const part of d.parts){
      const key=part.form+':'+part.kind
      if(!lists.has(key))lists.set(key,{key,form:part.form,kind:part.kind,items:[]})
      const item={s,level:part.level,local:part.matrix,world:one.multiplyMatrices(m,part.matrix).toArray(),color:tone.set(part.main&&tint||part.color).toArray(),slot:-1}
      lists.get(key).items.push(item)
      if(d.floats)s.items.push([lists.get(key),item])
    }
    for(const l of d.labels)labels.push({...l,s,matrix:m.clone().multiply(l.matrix)})
    for(const l of d.lights){
      where.set(...l.at).applyMatrix4(m)
      lights[l.big?1:0].push([where.x,where.y,where.z,l.color])
    }
    for(const o of d.ponds){
      const u=1.149*scale,m=pond({round:o.r*u,depth:o.depth*u,floor:o.floor,calm:.6,splash:{power:o.splash.power,wide:o.splash.wide*u}})
      m.position.set(x,y+o.y*u,z);m.rotation.y=turn
      m.userData.disposeGeometry=m.userData.disposeMaterial=true
      group.add(m);ponds.push([s,m])
    }
    for(const seat of d.seats){
      where.set(seat.x,seat.y,seat.z).applyMatrix4(m)
      seats.push({x:where.x,y:where.y,z:where.z,turn:turn+seat.turn,piece:i})
    }
    if(d.solid){
      where.set(d.solid.x,0,d.solid.z).applyMatrix4(m)
      solids.push({x:where.x,z:where.z,w:d.solid.w*scale,d:d.solid.d*scale,turn,top:y+d.size.h*scale,piece:i})
    }
  }
  // A few thin rods can ride along with the thicker ones of their kind.
  for(const [key,list] of lists){
    const thick=list.form==='rod'&&lists.get('cyl:'+list.kind)
    if(!thick||list.items.length>90)continue
    thick.items.push(...list.items);lists.delete(key)
    for(const s of spots)for(const pair of s.items)if(pair[0]===list)pair[0]=thick
  }
  const moving=new Set()
  for(const list of lists.values()){
    const n=list.items.length,geometry=form(list.form)
    const mesh=list.mesh=new T.InstancedMesh(geometry,special[list.kind]??surface(list.kind),n)
    mesh.geometry=lend(mesh,geometry)
    mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3),3)
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.frustumCulled=false;mesh.count=0;mesh.name=list.key
    mesh.castShadow=shadows&&!flat.has(list.kind);mesh.receiveShadow=!flat.has(list.kind)
    mesh.matrixAutoUpdate=false
    if(list.kind==='flame'||list.kind==='water')mesh.renderOrder=110
    group.add(mesh)
    moving.add(list.form)
  }
  const words=labels.length?signs(labels):null
  if(words)group.add(words)
  const glows=lights.map((list,i)=>{
    if(!list.length)return
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(list.flatMap(l=>l.slice(0,3)),3))
    g.setAttribute('color',new T.Float32BufferAttribute(list.flatMap(l=>tone.set(l[3]).toArray()),3))
    const points=new T.Points(g,halos[i])
    points.renderOrder=206;points.visible=false;points.userData.disposeGeometry=true
    group.add(points)
    return points
  })
  const eye=new T.Vector3(),last=new T.Vector3(Infinity,0,0),floats=spots.filter(s=>s.d.floats)
  function pack(){
    let changed=false
    for(const s of spots){
      const away=Math.hypot(eye.x-s.x,(eye.y-s.y)*.8,eye.z-s.z)
      // A step of slack, so nothing flickers on the line.
      const slack=r=>s.ring>=0&&s.ring<=r?1.06:1
      const ring=away<fine*s.grow*slack(0)?0:away<near*s.grow*slack(1)?1:away<s.reach*slack(2)?2:3
      if(ring!==s.ring){s.ring=ring;changed=true}
    }
    if(!changed)return
    for(const [s,m] of ponds)m.visible=s.ring<2
    // Words go when their sign does.
    if(words){
      const index=words.geometry.index
      let n=0
      labels.forEach((l,i)=>{if(l.s.ring<3)for(const k of [0,1,2,0,2,3])index.array[n++]=i*4+k})
      words.geometry.setDrawRange(0,n);index.needsUpdate=true
    }
    for(const {mesh,items} of lists.values()){
      const matrices=mesh.instanceMatrix,colors=mesh.instanceColor
      let n=0
      for(const item of items){
        const r=item.s.ring,l=item.level
        // Levels: 0 up close only, 1 near, 2 far only, 3 always.
        const on=r<3&&(l===3||(l===2?r===2:r<=l))
        item.slot=on?n:-1
        if(!on)continue
        matrices.array.set(item.world,n*16);colors.array.set(item.color,n*3);n++
      }
      mesh.count=n;mesh.visible=n>0
      matrices.clearUpdateRanges();matrices.needsUpdate=colors.needsUpdate=true
    }
  }
  function settle(s,x,y,z,turn,pitch,roll){
    const m=stand(x,y,z,turn,s.scale,pitch,roll)
    for(const [list,item] of s.items){
      one.multiplyMatrices(m,item.local).toArray(item.world)
      if(item.slot<0)continue
      const a=list.mesh.instanceMatrix
      a.array.set(item.world,item.slot*16);a.addUpdateRange(item.slot*16,16);a.needsUpdate=true
    }
  }
  function update(camera,t=0){
    group.updateWorldMatrix(true,false)
    group.worldToLocal(eye.setFromMatrixPosition(camera.matrixWorld))
    if(last.distanceToSquared(eye)>2.2){last.copy(eye);pack()}
    // Moored boats ride the swell.
    for(const [i,s] of floats.entries())if(s.ring<2)
      settle(s,s.x,s.y+.035*Math.sin(t*1.1+i*2),s.z,s.turn,.022*Math.sin(t*.9+i),.012*Math.sin(t*.7+i*1.7))
    stir([...moving].filter(name=>['flag','flame','jet'].includes(name)),t)
    const night=Math.min(1,evening.nightfall.value+.45*evening.afterglow.value)
    halos[0].opacity=.75*night;halos[1].opacity=.42*night
    screen.color.setScalar(.55+.45*night)
    for(const p of glows)if(p)p.visible=night>.02
  }
  const picked=new T.Object3D();picked.position.set(placements[0]?.[1]??0,(placements[0]?.[2]??0)+2,(placements[0]?.[3]??0)+6);picked.updateMatrixWorld()
  update(picked);last.x=Infinity
  function dispose(){
    group.traverse(m=>{
      if(m.isInstancedMesh)m.dispose()
      if(m.userData.disposeGeometry)m.geometry.dispose()
      if(m.userData.disposeMaterial){m.material.map?.dispose();m.material.dispose()}
    })
    group.removeFromParent()
  }
  return Object.assign(group,{update,seats,solids,dispose})
}
// One piece on its own, standing at the origin.
export const place=(what,options)=>street([[what,0,0,0]],options)
// A railing along a line of [x,z] corners: returns placements for street().
export function railingAlong(kind,points,y=0,options={}){
  const meter=1.149,out=[]
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[u,v]=points[i],long=Math.hypot(u-x,v-z)
    if(long<.05)continue
    out.push([pieces.railing({...options,kind,length:long/meter,open:i<points.length-1}),(x+u)/2,y,(z+v)/2,-Math.atan2(v-z,u-x)])
  }
  return out
}
