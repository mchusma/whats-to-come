// Ready-made things for any land:
//   const inn = blocks.add('beach cottage', 8, -12, { turn: .4, size: 1.2, color: '#e8b04a' })
//   blocks.list()   // [{ name, group, about, options, size: [w, h, d] }]
// inn is a handle to move, turn, scale or remove. A wrong name finds the closest one.
//
// A kit file exports `blocks`, a list of these. They stand on y 0 and face south
// (+z), with the origin in the middle of the footprint. PEOPLE ARE 2 UNITS TALL in a
// land, so a unit is a little under a metre: a front door is about 2.4 high.
//   name, group, about      plain words. group: buildings street vehicles fun characters nature
//   also                    optional, other names for it: ['hut', 'shack']
//   options                 every option with its default. color and the rest arrive here merged
//   size                    [width, height, depth]
//   make(options, tools)    returns an Object3D. tools is everything build() gets, with T, real and clay.
//                           Return new objects each time. Geometry and materials may be shared between
//                           copies: set userData.shared = true on those that must never be disposed.
//                           It may be a T.LOD: its first level is the near version and its last the far one
//   far(options, tools)     optional, instead of a T.LOD. 300 triangles or fewer
//   solids(options)         optional, [{ x, z, w, d, turn, top }] to walk around, [] for none. turn is rotation.y.
//                           Without it the boxes are worked out from the meshes
//   walks(options)          optional, [{ x, z, w, d, turn, y, rise }] to stand on, over water too: a pier, a bridge.
//                           y is the height of the top, or [y, y] from one end to the other. rise arches the middle
//   use                     optional, [{ label, run(thing, tools), at: [x, z], reach }], or just one. at is a spot
//                           on the block. Without it the button is on the whole thing. label may be label(thing)
//   update(thing, dt, time, clock, tools)   optional, every frame, once for each copy. tools.camera is there too
//   closing(thing)          optional, when one is removed or the land closes
//   moves: true             has live parts. Implied by update and closing. thing is then the very object
//                           make returned. Everything else is packed into instances: thing is only a handle,
//                           and changing its meshes later does nothing
//   place(x, z, options, tools)      instead of make, for things that are packed somewhere else
// While thing.userData.away is true (someone is driving it) it is not solid.
import * as T from './vendor/three.js'
import {boxesOf} from './land-solids.js'

const lite=typeof matchMedia!=='undefined'&&matchMedia('(pointer:coarse)').matches
// One file per kit. A big kit splits itself up and joins the parts here.
const files=['kit-buildings.js','kit-vehicles.js','kit-fun.js','kit-characters.js','kit-street.js','kit-nature.js']
const known=[],names=new Map()
const plain=s=>String(s??'').toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim()
const tight=s=>plain(s).replace(/ /g,'')
const note=text=>console.warn('[blocks] '+text)

export function register(list,from='a kit'){
  for(const b of Array.isArray(list)?list:[]){
    if(!b?.name||typeof (b.make??b.place)!=='function'){note(from+' has a block without a name or a make: '+b?.name);continue}
    if(names.get(tight(b.name))?.name===b.name){note(from+' repeats '+b.name);continue}
    known.push(b);names.set(tight(b.name),b)
  }
  // A real name always beats another block's nickname.
  for(const b of known)for(const n of [b.also??[]].flat())if(!names.has(tight(n)))names.set(tight(n),b)
}
let loading
// A kit that is missing or broken leaves the others standing.
export const loadBlocks=()=>loading??=Promise.all(files.map(f=>import('./'+f).then(m=>[f,m.blocks],e=>{note(f+' did not load: '+e.message)})))
  .then(kits=>{for(const k of kits)if(k)register(k[1],k[0])})
export const blockList=()=>known.map(({name,group='fun',about='',options={},size=[1,1,1]})=>({name,group,about,options:{...options},size:[...size]}))

function apart(a,b){
  let row=Array.from({length:b.length+1},(_,i)=>i)
  for(let i=1;i<=a.length;i++){
    const next=[i]
    for(let j=1;j<=b.length;j++)next[j]=Math.min(next[j-1]+1,row[j]+1,row[j-1]+(a[i-1]!==b[j-1]))
    row=next
  }
  return row[b.length]
}
// Shared words count most, then spelling.
export function closest(name,group){
  const want=tight(name),fits=b=>!group||b.group===group
  if(names.has(want)&&fits(names.get(want)))return names.get(want)
  const words=plain(name).split(' ').map(w=>w.replace(/s$/,''))
  let best=null,most=-Infinity
  for(const [key,b] of names){
    if(!fits(b))continue
    const own=plain(b.name+' '+[b.also??[]].flat().join(' ')).split(' ').map(w=>w.replace(/s$/,''))
    const score=words.filter(w=>w&&own.includes(w)).length*2-apart(want,key)/Math.max(want.length,key.length,1)
    if(score>most){most=score;best=b}
  }
  return best
}
const number=(n,or)=>n!==null&&n!==undefined&&n!==''&&typeof n!=='boolean'&&Number.isFinite(+n)?+n:or
// Defaults, with a number kept a number whatever was passed in.
function merged(defaults={},given){
  const out={...defaults}
  for(const [k,v] of Object.entries(given)){
    if(v===undefined)continue
    out[k]=typeof defaults[k]==='number'?number(v,defaults[k]):v
  }
  return out
}
const flat=m=>m.material.transparent||m.userData.flat
function lit(o){o.traverse(m=>{if(m.isMesh&&!Array.isArray(m.material)){m.castShadow=!flat(m);m.receiveShadow=!m.material.isMeshBasicMaterial}})}

// Everything one block is made of, joined into one mesh per material. Null
// when it holds something that has to stay as it is.
const one=new T.Matrix4(),each=new T.Matrix4(),turned=new T.Matrix3(),v=new T.Vector3()
export function packed(object){
  object.updateMatrixWorld(true)
  const back=object.matrixWorld.clone().invert(),sets=new Map(),rows=[]
  let fits=true,corners=0
  const hidden=m=>{for(let p=m;p;p=p===object?null:p.parent)if(!p.visible)return true;return false}
  object.traverse(m=>{
    if(m.isPoints||m.isLine||m.isSprite||m.isLight||m.isSkinnedMesh)fits=false
    if(!fits||!m.isMesh||hidden(m))return
    const g=m.geometry
    if(Array.isArray(m.material)||Object.keys(g.morphAttributes).length||g.isInstancedBufferGeometry)return void(fits=false)
    if(m.isInstancedMesh){
      // Rows of the same thing stay a row, repeated for every copy.
      one.multiplyMatrices(back,m.matrixWorld)
      rows.push({like:m,geometry:g,inner:Array.from({length:m.count},(_,i)=>{m.getMatrixAt(i,each);return new T.Matrix4().multiplyMatrices(one,each)}),colors:m.instanceColor,
        own:Object.keys(g.attributes).filter(n=>g.attributes[n].isInstancedBufferAttribute)})
      return
    }
    const names=Object.keys(g.attributes).filter(n=>n!=='tangent').sort()
    const key=m.material.uuid+names.map(n=>n+g.attributes[n].itemSize)+m.castShadow+m.receiveShadow+m.renderOrder
    if(!sets.has(key))sets.set(key,{like:m,names,data:Object.fromEntries(names.map(n=>[n,[]])),index:[],n:0})
    const set=sets.get(key)
    {
      one.multiplyMatrices(back,m.matrixWorld)
      turned.getNormalMatrix(one)
      const count=g.attributes.position.count
      if((corners+=count)>60000)return void(fits=false)
      for(const n of names){
        const a=g.attributes[n],out=set.data[n]
        for(let i=0;i<count;i++){
          if(n==='position'||n==='normal'){
            v.fromBufferAttribute(a,i)
            if(n==='position')v.applyMatrix4(one);else v.applyMatrix3(turned).normalize()
            out.push(v.x,v.y,v.z)
          }else for(let k=0;k<a.itemSize;k++)out.push(a.getComponent(i,k))
        }
      }
      // A mirrored part would otherwise show its inside.
      const flip=one.determinant()<0,all=g.index?.count??count
      const from=Math.min(all,g.drawRange.start),to=Math.min(all,from+g.drawRange.count)
      for(let i=from;i+2<to;i+=3)for(const k of flip?[0,2,1]:[0,1,2])set.index.push(set.n+(g.index?g.index.getX(i+k):i+k))
      set.n+=count
    }
  })
  if(!fits)return null
  const look=m=>({material:m.material,cast:m.castShadow,receive:m.receiveShadow,order:m.renderOrder})
  return [...rows.map(({like,...row})=>({...row,...look(like)})),...[...sets.values()].map(({like,names,data,index})=>{
    const g=new T.BufferGeometry()
    for(const n of names)g.setAttribute(n,new T.Float32BufferAttribute(data[n],like.geometry.attributes[n].itemSize))
    g.setIndex(index)
    return {geometry:g,made:true,...look(like)}
  })]
}
// The near and far shapes inside a T.LOD, or the thing itself.
const levels=o=>o.isLOD&&o.levels.length?[o.levels[0].object,o.levels.length>1?o.levels.at(-1).object:null]:[o,null]
const cube=new T.BoxGeometry(1,1,1),unseen=new T.MeshBasicMaterial()
unseen.userData.shared=true

// root: where handles go. planted: a Group beside it, for the packed meshes.
// tools: what make() may use. guard: runs a kit's code so an error stops only that.
export function blocksFor({root,planted,tools,solid,walk=()=>()=>{},use,guard=f=>f,changed=()=>{}}){
  const items=new Set(),groups=new Map(),eye=new T.Vector3(1e9,0,0)
  let turn=0,rest=0,repack=true,live=0
  // One shape with one set of options. Copies share all of it.
  function groupOf(b,options,made,key,list){
    const [close,plain]=levels(made),near=packed(close)
    if(!near)return null
    let far=plain&&packed(plain)
    if(!far&&b.far)try{const o=b.far(options,tools);lit(o);far=packed(o)}catch(e){note(b.name+' has no far version: '+e.message)}
    const g={key,near,far,list,data:made.userData,items:new Set(),meshes:[],room:0,stale:true}
    groups.set(key,g)
    return g
  }
  function fresh(b,options){
    const o=b.make(options,tools)
    if(!o?.isObject3D)throw new Error('make did not return an object')
    lit(o)
    return o
  }
  function boxes(b,options,made){
    if(b.solids)return b.solids(options)??[]
    return boxesOf(made,made).map(x=>({...x,turn:-x.turn}))
  }
  function join(i){
    if(items.has(i))return
    items.add(i);i.group?.items.add(i);i.was=null;i.ring=-1;i.away=false;repack=true
    if(i.solid)i.offs.push(i.unsolid=solid(i.thing))
    if(i.walks.length)i.offs.push(walk(i.thing,i.walks))
    for(const u of i.uses)i.offs.push(use(u.on,typeof u.label==='function'?u.label(i.thing):u.label,()=>u.run?.(i.thing,tools),u.reach,i.thing.shy))
  }
  function leave(i){
    if(!items.delete(i))return
    for(const off of i.offs.splice(0))off?.()
    if(i.group){i.group.items.delete(i);i.group.stale=true}
    i.b.closing&&guard(i.b.closing,i.b.name)(i.thing)
    repack=true;changed()
  }
  function add(name,x=0,z=0,given={},group){
    const b=closest(name,group)
    if(!b){note('there are no blocks yet, so no '+name);return new T.Object3D()}
    if(!names.has(tight(name)))note(`there is no '${name}'. Here is '${b.name}' instead`)
    const {turn=0,size=1,y=0,...rest}=given&&typeof given==='object'?given:{},options=merged(b.options,rest)
    x=number(x,0);z=number(z,0)
    const at={turn:number(turn,0),size:Math.min(20,Math.max(.05,number(size,1))),y:number(y,0)}
    try{
      if(b.place)return b.place(x,z,{...options,...at},tools)
      const moving=b.moves||b.update||b.closing
      let key=b.name+'|'
      try{key+=JSON.stringify(options)}catch{key+=Math.random()}
      // The second of a kind is ready at once.
      let group=moving?null:groups.get(key),made=group?null:fresh(b,options)
      made?.updateMatrixWorld(true)
      const list=group?.list??boxes(b,options,levels(made)[0])
      if(!moving)group??=groupOf(b,options,made,key,list)
      let thing=made
      if(group){
        thing=new T.Object3D()
        thing.userData={...group.data}
        // Not drawn. It is what a tap lands on, and how big the thing is.
        const [w,h,d]=b.size??[1,1,1],hit=new T.Mesh(cube,unseen)
        hit.visible=false;hit.position.y=h/2;hit.scale.set(w,h,d);thing.add(hit)
      }else if(!made.matrix.equals(one.identity())){
        thing=new T.Group();thing.userData=made.userData;thing.add(made)
      }
      thing.name||=b.name
      for(const q of list){
        const o=new T.Object3D()
        o.position.set(q.x??0,0,q.z??0);o.rotation.y=q.turn??0
        o.userData.solidBox=new T.Box3(new T.Vector3(-q.w/2,0,-q.d/2),new T.Vector3(q.w/2,q.top??b.size?.[1]??2,q.d/2))
        thing.add(o)
      }
      // Said here so solid() reads the boxes above and not every mesh again.
      if(!group)thing.userData.solidOnly=true
      const uses=[b.use??[]].flat().map(u=>{
        let on=thing
        if(u.at){
          on=new T.Object3D();on.position.set(u.at[0],0,u.at[1]);on.userData.landReach=[-.4,.4,-.4,.4,1.9];thing.add(on)
        }
        return {...u,on}
      })
      thing.position.set(x,at.y,z);thing.rotation.y=at.turn;thing.scale.setScalar(at.size)
      const i={b,thing,group,uses,solid:list.length>0,walks:b.walks?.(options)??[],offs:[],matrix:new T.Matrix4(),reach:Math.max(...b.size??[1])*at.size}
      i.run=b.update&&guard(b.update,b.name)
      root.add(thing);join(i)
      // Taking it out and putting it back works.
      thing.addEventListener('added',()=>join(i))
      return thing
    }catch(e){
      note(`'${b.name}' could not be made: ${e.stack??e}`)
      return new T.Object3D()
    }
  }
  const here=o=>{for(let p=o;p;p=p.parent)if(p===root)return true;return false}
  function drop(g){for(const m of g.meshes){m.removeFromParent();m.dispose()}g.meshes=[]}
  function throwAway(g){
    drop(g);groups.delete(g.key)
    for(const p of [...g.near,...g.far??[]]){
      if(p.made||!p.geometry.userData.shared)p.geometry.dispose()
      if(!p.material.userData.shared){for(const v of Object.values(p.material))if(v?.isTexture)v.dispose();p.material.dispose()}
    }
  }
  function fill(g){
    g.stale=false
    if(!g.items.size){throwAway(g);return}
    if(g.items.size>g.room||!g.meshes.length){
      drop(g)
      g.room=g.items.size<3?g.items.size:Math.ceil(g.items.size*1.5)
      for(const [ring,parts] of [g.near,g.far].entries())for(const p of parts??[]){
        const k=p.inner?.length??1
        let shape=p.geometry
        if(p.own?.length){
          // Numbers that belong to each one of a row, said again for every copy.
          shape=new T.BufferGeometry();shape.index=p.geometry.index
          for(const [n,a] of Object.entries(p.geometry.attributes)){
            if(!p.own.includes(n)){shape.setAttribute(n,a);continue}
            const all=new a.array.constructor(k*a.itemSize*g.room)
            for(let c=0;c<g.room;c++)all.set(a.array.subarray(0,k*a.itemSize),c*k*a.itemSize)
            shape.setAttribute(n,new T.InstancedBufferAttribute(all,a.itemSize,a.normalized))
          }
        }
        const m=new T.InstancedMesh(shape,p.material,g.room*k)
        if(p.colors){
          const all=new Float32Array(k*3*g.room)
          for(let c=0;c<g.room;c++)all.set(p.colors.array.subarray(0,k*3),c*k*3)
          m.instanceColor=new T.InstancedBufferAttribute(all,3)
        }
        m.userData.inner=p.inner
        m.castShadow=p.cast;m.receiveShadow=p.receive;m.renderOrder=p.order;m.userData.ring=ring
        planted.add(m);g.meshes.push(m)
      }
    }
    for(const m of g.meshes){
      let n=0
      for(const i of g.items)if(i.ring===m.userData.ring&&i.thing.visible){
        if(m.userData.inner)for(const q of m.userData.inner)m.setMatrixAt(n++,one.multiplyMatrices(i.matrix,q))
        else m.setMatrixAt(n++,i.matrix)
      }
      m.count=n;m.visible=n>0;m.instanceMatrix.needsUpdate=true
      if(n)m.computeBoundingSphere()
    }
  }
  return {
    api:{add:(name,x,z,options)=>add(name,x,z,options),list:blockList},
    // One of the clay characters, whatever else shares its name.
    character:(name,x,z,options)=>known.some(b=>b.group==='characters')?add(name,x,z,options,'characters'):null,
    // True when something came, went or moved, so shadows are drawn again.
    tick(camera,dt,time,clock){
      tools.camera=camera
      const back=root.matrixWorld,e=camera.matrixWorld.elements
      root.updateWorldMatrix(true,false)
      live=0
      if((rest-=dt)<0){rest=.25;for(const i of [...items])if(!here(i.thing))leave(i)}
      let moved=repack
      const x=e[12]-back.elements[12],y=e[13]-back.elements[13],z=e[14]-back.elements[14],step=Math.hypot(x-eye.x,y-eye.y,z-eye.z)>1.5
      if(step)eye.set(x,y,z)
      // With hundreds of things, a few of them are looked at each frame.
      const every=Math.ceil(items.size/250);turn=(turn+1)%Math.max(1,every)
      let n=0
      one.copy(back).invert()
      const away=one.clone()
      for(const i of [...items]){
        const due=n++%every===turn
        if(!i.group){
          i.run?.(i.thing,dt,time,clock,tools)
          if(!!i.thing.userData.away!==i.away){
            i.away=!i.away
            if(i.solid){if(i.away)i.unsolid?.();else i.offs.push(i.unsolid=solid(i.thing))}
          }
          const p=i.thing.position
          if(Math.hypot(p.x-eye.x,p.z-eye.z)<45+i.reach)live++
          continue
        }
        if(due||!i.was){
          i.thing.updateWorldMatrix(true,false)
          each.multiplyMatrices(away,i.thing.matrixWorld)
          if(!i.was||!each.equals(i.matrix)||i.was.seen!==i.thing.visible){
            i.matrix.copy(each);i.was={seen:i.thing.visible};i.group.stale=true;moved=true
          }else if(!step)continue
        }else if(!step)continue
        const m=i.matrix.elements,far=Math.hypot(m[12]-eye.x,m[13]-eye.y,m[14]-eye.z)
        // A little slack, so nothing flickers on the line.
        const ring=i.group.far&&far>(lite?26:44)*(i.ring===0?1.05:1)+i.reach*1.6?1:0
        if(ring!==i.ring){i.ring=ring;i.group.stale=true}
      }
      for(const g of [...groups.values()])if(g.stale)fill(g)
      repack=false
      return moved
    },
    // Something with moving parts is near enough for its shadow to matter.
    get busy(){return live>0},
    get size(){return items.size},
    clear(){
      for(const i of [...items])leave(i)
      for(const g of [...groups.values()])throwAway(g)
    }
  }
}
