// Trees, stones, flowers and water for a built land. Everything of one kind is
// drawn together, detailed near you and plain far away, so a wood stays cheap.
// Each helper gives back a plain Object3D to move, turn, scale or remove.
import * as T from './vendor/three.js'
import {daylight,surface} from './daylight.js'
import {lend} from './models.js'
import {plant,looks,boulder,fieldStone,tuft,blooms,seeded} from './land-plants.js'
import {pool,clock,lite} from './land-terrain.js'

const alike={tree:'oak',cherry:'blossom',fir:'pine',spruce:'pine',christmas:'pine',cactuses:'cactus',saguaro:'cactus',autumn:'maple',bare:'dead',shrub:'bush',hedge:'bush',lavender:'heather',baobab:'acacia',umbrella:'acacia'}
export const treeKind=name=>{const k=String(name??'').toLowerCase();return looks[k]?k:alike[k]??'oak'}
const number=(n,or,low=-Infinity,high=Infinity)=>Math.min(high,Math.max(low,n!==null&&n!==undefined&&n!==''&&Number.isFinite(+n)?+n:or))
const paint=(value,or)=>{const c=new T.Color(or);try{if(value!==undefined)c.set(value)}catch{}return c}

// Shared by every land and never thrown away. Bigger plants bend less for
// each metre, because the breeze grows with the distance from the root.
const made=new Map()
function material(name,kind,breeze,photo){
  if(made.has(name))return made.get(name)
  const m=daylight(kind),base=m.onBeforeCompile
  m.vertexColors=true;m.userData.shared=true
  if(breeze!==undefined)m.onBeforeCompile=shader=>{base(shader);shader.uniforms.breeze={value:breeze};if(photo)shader.uniforms.body={value:shader.uniforms.body.value.clone().setW(photo)}}
  made.set(name,m)
  return m
}
const wood=()=>material('wood','bark')
const leaves=kind=>material('leaves '+kind,kind==='palm'?'palm':'leaf',{palm:.0016,pine:.0007,cypress:.0009,bush:.02,heather:.05}[kind]??.0014,kind==='blossom'||kind==='heather'?.12:.35)
const flesh=()=>material('flesh','stucco',0,.45)
const blade=()=>material('blade','leaf',.05)

// Past seventy metres a leaf is smaller than a pixel. A third of them, each
// grown to cover the same patch of sky, look the same.
const away=70,thinned=new Map()
export function sparse(g,keep=3,least=300){
  if(!g?.attributes.color||g.index.count<least*3)return g
  if(!thinned.has(g)){
    const at=g.attributes.position,old=g.index.array,parent=new Int32Array(at.count).map((_,i)=>i)
    const root=i=>{while(parent[i]!==i)i=parent[i]=parent[parent[i]];return i}
    for(let i=0;i<old.length;i+=3){parent[root(old[i])]=root(old[i+1]);parent[root(old[i+1])]=root(old[i+2])}
    const leaves=new Map()
    for(let i=0;i<old.length;i+=3){const r=root(old[i]);if(!leaves.has(r))leaves.set(r,[]);leaves.get(r).push(old[i],old[i+1],old[i+2])}
    const p=at.clone(),index=[],mid=new T.Vector3(),v=new T.Vector3()
    let n=0
    for(const list of leaves.values()){
      if(n++%keep)continue
      const own=[...new Set(list)]
      mid.set(0,0,0)
      for(const i of own)mid.add(v.fromBufferAttribute(at,i))
      mid.divideScalar(own.length)
      for(const i of own){v.fromBufferAttribute(at,i).sub(mid).multiplyScalar(Math.sqrt(keep)).add(mid);p.setXYZ(i,v.x,v.y,v.z)}
      index.push(...list)
    }
    const out=new T.BufferGeometry()
    for(const [name,a] of Object.entries(g.attributes))out.setAttribute(name,name==='position'?p:a)
    out.setIndex(index);out.boundingSphere=g.boundingSphere;out.boundingBox=g.boundingBox
    thinned.set(g,out)
  }
  return thinned.get(g)
}
const spot=new T.Matrix4(),place=new T.Vector3()
const boulders=[]
const rockShape=(i,far)=>(boulders[i*2+far]??=boulder(i,far?2:7,[.62,.8,.7][i]))
const stones=[]
const wallStone=i=>stones[i]??=fieldStone(i)
function batch(list,geometry,look,{shadow=true}={}){
  const mesh=new T.InstancedMesh(geometry,look,Math.max(1,list.length))
  mesh.geometry=lend(mesh,geometry)
  list.forEach(({matrix,color},i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color)})
  mesh.count=list.length;mesh.castShadow=shadow;mesh.receiveShadow=true
  return mesh
}

// root: where things are added. planted: a Group beside it, for the meshes.
// solid: how a trunk or a boulder stops you.
export function natureFor({root,planted,solid,near=lite?18:38}){
  const groves=new Map(),at=new T.Vector3(1e9,0,0)
  let count=0,stale=true,rest=0
  function follow(handle,grove,color,bark){
    // The first look at where it stands is taken on the next frame, so you can still move it.
    grove.items.push({handle,color,bark,matrix:new T.Matrix4()})
    stale=true;rest=0
  }
  function groveOf(key,make){
    if(!groves.has(key))groves.set(key,{items:[],parts:make(),meshes:[],room:0})
    return groves.get(key)
  }
  function handle(x,z,size,turn){
    const o=new T.Object3D()
    o.position.set(number(x,0),0,number(z,0));o.scale.setScalar(size);o.rotation.y=turn
    root.add(o)
    return o
  }
  function block(o,w,h,turn=0,d=w){
    const b=new T.Object3D()
    b.rotation.y=turn
    b.userData.solidBox=new T.Box3(new T.Vector3(-w/2,0,-d/2),new T.Vector3(w/2,h,d/2))
    o.add(b)
  }
  function tree(kind,x=0,z=0,{size=1,color,turn}={}){
    kind=treeKind(kind);size=number(size,1,.1,6)
    const n=count++,look=looks[kind],roll=seeded(n*13+5),variant=n%2,shapes=plant(kind,variant)
    const o=handle(x,z,size*(.9+.2*roll()),number(turn,roll()*6.283))
    const tone=paint(color,look.leaves??look.body??look.bark)
    tone.offsetHSL((roll()-.5)*.022,(roll()-.5)*.06,(roll()-.5)*.045)
    const grove=groveOf(kind+variant,()=>['wood','leaves','body'].filter(p=>shapes.near[p]).map(p=>
      ({near:shapes.near[p],far:shapes.far[p],bark:p==='wood',leafy:p==='leaves',keep:/pine|cypress|palm/.test(kind)?3:4,look:p==='wood'?wood():p==='body'?flesh():leaves(kind)})))
    const low=kind==='bush'||kind==='heather'
    o.userData.landReach=[-.5*size,.5*size,-.5*size,.5*size,low?1:2.4]
    follow(o,grove,tone,look.bark&&paint(kind==='dead'?color:undefined,look.bark))
    if(solid&&kind!=='heather'){block(o,low?.8:.62,low?.8:2);solid(o)}
    return o
  }
  function rock(size=1,x=0,z=0,{color,turn}={}){
    size=number(size,1,.05,14)
    const n=count++,roll=seeded(n*17+3),i=n%3,o=handle(x,z,size,number(turn,roll()*6.283))
    // Settled into the ground, not balanced on it.
    o.position.y=size*.16
    const tone=paint(color,'#968c80').offsetHSL(0,0,(roll()-.5)*.06)
    const grove=groveOf('rock'+i,()=>[{near:rockShape(i,0),far:rockShape(i,1),look:surface('rock')}])
    o.userData.landReach=[-size,size,-size,size,size*.8]
    follow(o,grove,tone)
    if(solid&&size>.4){block(o,1.62,.75);block(o,1.62,.75,.785);solid(o)}
    return o
  }
  // Points spread evenly inside a wandering circle.
  function scatter(n,radius,roll,put){
    const list=[]
    for(let i=0;i<n;i++){
      const a=i*2.39996,r=radius*Math.sqrt((i+.5)/n)*(.94+.16*roll())
      place.set(Math.cos(a)*r+(roll()-.5)*.35,0,Math.sin(a)*r+(roll()-.5)*.35)
      list.push(put(i,r/radius))
    }
    return list
  }
  const stand=(size,turn,y=0,high=size)=>new T.Matrix4().makeRotationY(turn).scale(new T.Vector3(size,high,size)).setPosition(place.x,y,place.z)
  function grass(x=0,z=0,radius=3,{color,tall=.7}={}){
    radius=number(radius,3,.2,40);tall=number(tall,.7,.05,2.5)
    const roll=seeded(count++*7+1),o=handle(x,z,1,0),tone=paint(color,'#8fa452')
    const list=scatter(Math.min(lite?1500:4200,Math.ceil(radius*radius*(lite?12:26))),radius,roll,(i,out)=>
      ({matrix:stand(tall*1.5,roll()*6.283,0,tall*(.7+.5*roll())*(1-.45*out*out)),color:tone.clone().offsetHSL((roll()-.5)*.03,0,(roll()-.5)*.08)}))
    o.add(batch(list,tuft(count%5,7,2),blade(),{shadow:false}))
    return o
  }
  const petals=['#f4f0e6','#f0b429','#e8637c','#8f6fd0','#e8763e']
  function flowers(x=0,z=0,radius=2,{color}={}){
    radius=number(radius,2,.2,30)
    const roll=seeded(count++*11+9),o=handle(x,z,1,0),{stems,petals:cups}=blooms(count%4),colors=color===undefined?petals:[color].flat()
    const list=scatter(Math.min(lite?700:1900,Math.ceil(radius*radius*9)),radius,roll,()=>
      ({matrix:stand(1.5+.7*roll(),roll()*6.283,0,.8+.55*roll()),color:paint(colors[Math.floor(roll()*colors.length)],petals[0]).offsetHSL((roll()-.5)*.02,0,(roll()-.5)*.05)}))
    const green=paint(undefined,'#6f9440')
    o.add(batch(list,cups,blade(),{shadow:false}),batch(list.map(({matrix})=>({matrix,color:green})),stems,blade(),{shadow:false}),
      batch(list.map(({matrix})=>({matrix:matrix.clone().scale(new T.Vector3(.4,.36,.4)),color:green})),tuft(count%4,5,1),blade(),{shadow:false}))
    return o
  }
  function pond(x=0,z=0,radius=5,{color}={}){
    radius=number(radius,5,.6,40)
    const n=count++,roll=seeded(n*19+2),o=handle(x,z,1,0),water=pool(radius,n)
    water.position.y=.045;o.add(water)
    const shore=a=>radius*(1+.1*Math.sin(a*2+n)+.06*Math.sin(a*5+n*2))
    const around=Math.ceil(radius*7),rim=[[],[]]
    for(let i=0;i<around;i++){
      const a=(i+roll()*.7)/around*6.283,size=.1+.3*roll()**2.4,r=shore(a)*.985+(roll()-.4)*.4
      place.set(Math.cos(a)*r,0,Math.sin(a)*r)
      rim[i%2].push({matrix:stand(size,roll()*6.283,.03),color:paint(color,'#9a9184').offsetHSL(0,0,(roll()-.5)*.14)})
    }
    rim.forEach((list,i)=>o.add(batch(list,rockShape(i,1),surface('rock'))))
    const reeds=[]
    for(let i=0;i<radius*9;i++){
      const a=Math.floor(roll()*4)*1.7+n+roll()*.75,r=shore(a)*(.9+.12*roll())
      place.set(Math.cos(a)*r,0,Math.sin(a)*r)
      reeds.push({matrix:stand(.85,roll()*6.283,0,.9+.7*roll()),color:paint(undefined,roll()<.3?'#b7a765':'#6f8f45')})
    }
    o.add(batch(reeds,tuft(3,5,2),blade(),{shadow:false}))
    if(solid){
      for(const t of [0,1.047,2.094])block(o,radius*1.76,.5,t,radius*1.02)
      solid(o)
    }
    return o
  }
  // A dry-stone wall: five uneven courses and a row of stones on edge.
  function wall(x=0,z=0,length=8,{turn=0,color,high=1}={}){
    length=number(length,8,.5,60);high=number(high,1,.3,3)
    const roll=seeded(count++*23+4),o=handle(x,z,1,number(turn,0)),list=[],shape=count%3,rows=Math.max(2,Math.round(high/.2))
    const put=(px,py,w,h,d,lean=0)=>{
      const m=new T.Matrix4().makeRotationFromEuler(new T.Euler((roll()-.5)*.07,(roll()-.5)*.12+(roll()<.5?0:Math.PI),lean+(roll()-.5)*.07)).scale(new T.Vector3(w,h,d)).setPosition(px,py,(roll()-.5)*.05)
      list.push({matrix:m,color:paint(color,'#a39a8b').offsetHSL((roll()-.5)*.03,(roll()-.5)*.05,(roll()-.5)*.13)})
    }
    for(let j=0;j<rows;j++){
      for(let u=-length/2-roll()*.2;u<length/2;){
        const w=.24+.36*roll()
        put(u+w/2,(j+.5)*high/rows*.86-.03,w*1.03,high/rows*(.9+.25*roll()),.52-.14*j/rows);u+=w
      }
    }
    for(let u=-length/2;u<length/2;u+=.15+.05*roll())put(u,high*.92,.15,.24+.09*roll(),.36,.2)
    // One stone a wall, turned both ways round, so each wall is one draw.
    if(list.length)o.add(batch(list,wallStone(shape),surface('rock')))
    if(solid){block(o,length,high,0,.6);solid(o)}
    return o
  }
  function sign(text,x=0,z=0,{color='#2f6f73',turn=0,ink='#f8f0dc',size=1}={}){
    const o=timberSign(text,color,ink)
    o.position.set(number(x,0),0,number(z,0));o.rotation.y=number(turn,0);o.scale.setScalar(number(size,1,.2,5))
    root.add(o)
    solid?.(o)
    return o
  }
  const owned=o=>{for(let p=o;p;p=p.parent)if(p===root)return true;return false}
  function refresh(eye){
    for(const [key,g] of groves){
      g.items=g.items.filter(i=>owned(i.handle))
      if(g.items.length>g.room||!g.meshes.length){
        for(const m of g.meshes){m.removeFromParent();m.dispose()}
        g.room=Math.max(4,Math.ceil(g.items.length*1.4))
        g.meshes=g.parts.flatMap(p=>['near','far','away'].map(way=>{
          const m=new T.InstancedMesh(way!=='away'?p[way]:p.leafy?sparse(p.far,p.keep):p.far,p.look,g.room)
          // The shadow picture ends before the furthest ones.
          m.castShadow=way!=='away';m.receiveShadow=true;m.frustumCulled=false
          m.userData={way,bark:p.bark};planted.add(m)
          return m
        }))
      }
      for(const m of g.meshes){
        let n=0
        for(const i of g.items){
          const e=i.matrix.elements,d=Math.hypot(e[12]-eye.x,e[14]-eye.z)
          const way=d<near*Math.max(1,e[5]*.7)?'near':d<away?'far':'away'
          if(!i.shown||way!==m.userData.way)continue
          m.setMatrixAt(n,i.matrix);m.setColorAt(n++,m.userData.bark?i.bark:i.color)
        }
        m.count=n;m.visible=n>0
        m.instanceMatrix.needsUpdate=true
        if(m.instanceColor)m.instanceColor.needsUpdate=true
      }
      if(!g.items.length){for(const m of g.meshes){m.removeFromParent();m.dispose()}groves.delete(key)}
    }
  }
  return {
    api:{tree,rock,grass,flowers,pond,wall,sign},
    get size(){return count},
    // Follows anything that was moved, and swaps detail as you walk. True when
    // something changed shape or place, so its shadow has to be drawn again.
    tick(dt,eye){
      clock.value+=dt
      if((rest-=dt)>0)return false
      rest=.2
      let moved=stale
      root.updateWorldMatrix(true,false)
      const inverse=spot.copy(root.matrixWorld).invert()
      for(const g of groves.values())for(const i of g.items){
        let shown=true
        for(let p=i.handle;p&&p!==root;p=p.parent)shown&&=p.visible
        i.handle.updateWorldMatrix(true,false)
        const now=i.handle.matrixWorld
        if(i.last&&i.shown===shown&&i.last.equals(now)){if(owned(i.handle))continue;moved=true;continue}
        i.shown=shown;i.last=(i.last??new T.Matrix4()).copy(now)
        i.matrix.multiplyMatrices(inverse,now);moved=true
      }
      if(!moved&&at.distanceTo(eye)<2.5)return false
      stale=false;at.copy(eye);refresh(eye)
      return moved
    },
    clear(){
      for(const g of groves.values())for(const m of g.meshes){m.removeFromParent();m.dispose()}
      groves.clear();stale=true
    }
  }
}

// Painted boards on a post. The lettering is brushed onto a picture once.
export function timberSign(text,color='#2f6f73',ink='#f6ecd4'){
  const group=new T.Group(),words=String(text??''),wide=Math.min(6,Math.max(1.6,.6+words.length*.3)),high=.8
  const part=(kind,tone,w,h,d,x,y,z,turn=0)=>{
    const mesh=new T.InstancedMesh(new T.BoxGeometry(1,1,1),surface(kind),1)
    mesh.setMatrixAt(0,new T.Matrix4().makeRotationZ(turn).scale(new T.Vector3(w,h,d)).setPosition(x,y,z));mesh.setColorAt(0,paint(tone,'#8a6a4a'))
    mesh.castShadow=mesh.receiveShadow=true;mesh.userData.disposeGeometry=true;group.add(mesh)
  }
  const posts=wide>2.4?[-wide*.36,wide*.36]:[0]
  for(const x of posts){part('wood','#8b6c4d',.15,2.02,.15,x,.95,0);part('wood','#765a3f',.21,.06,.21,x,1.98,0)}
  part('wood',color,wide,high*.485,.055,0,1.46+high*.25,.1,.004);part('wood',color,wide-.05,high*.485,.055,.012,1.46-high*.25,.1,-.005)
  const canvas=typeof document==='undefined'?null:document.createElement('canvas')
  if(!canvas)return group
  canvas.width=Math.round(wide*200);canvas.height=Math.round(high*200)
  const pen=canvas.getContext('2d')
  let size=128
  do pen.font='600 '+size+'px "Avenir Next","Gill Sans","Trebuchet MS",sans-serif';while(pen.measureText(words).width>canvas.width-46&&(size-=4)>18)
  pen.textAlign='center';pen.textBaseline='middle';pen.fillStyle=ink
  pen.fillText(words,canvas.width/2,canvas.height/2+6)
  // Weather has taken a few flecks of the paint, along the grain.
  pen.globalCompositeOperation='destination-out'
  const roll=seeded(words.length*7+words.charCodeAt(0)||3)
  for(let i=0;i<wide*90;i++){pen.globalAlpha=.1+.4*roll();pen.fillRect(roll()*canvas.width,roll()*canvas.height,2+16*roll()**2,.6+1.1*roll())}
  pen.globalAlpha=1;pen.clearRect(0,canvas.height/2-1.5,canvas.width,3)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const face=new T.Mesh(new T.PlaneGeometry(wide,high),new T.MeshStandardMaterial({map,transparent:true,roughness:.7,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}))
  face.position.set(0,1.46,.1295);face.receiveShadow=true
  face.userData={disposeGeometry:true,disposeMaterial:true,lettering:map}
  group.add(face)
  return group
}
