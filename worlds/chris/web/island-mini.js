// Keeps the island map true. Each land is built once in a hidden frame, made
// small and kept in IndexedDB until one of its files changes.
import * as T from './vendor/three.js'
import {lands,turn} from '../../../shared/lands.js'
import {seat,mini,cityLevel,cityMini,hub} from './island-guide.js'
import {layout,places,setPlaces} from './island-places.js'
import {addPlace,findPlaces,known,placesIn} from './region.js'
import {altitude} from './island-terrain.js'
import {grove} from './island-trees.js'
import {evening} from './daylight.js'

const version=4,scales={chris:cityMini},tall={chris:1.7}
// Balboa's boardwalk is where Brooke's (0, 0) is.
// A spot is a land or a neighborhood, which knows its own seat.
const origin=l=>l.seat??(l.id==='brooke'?[11.9,64.45]:seat(l))

let opened
const store=()=>opened??=new Promise((done,no)=>{
  const ask=indexedDB.open('chris.map',1)
  ask.onupgradeneeded=()=>ask.result.createObjectStore('minis')
  ask.onsuccess=()=>done(ask.result);ask.onerror=()=>no(ask.error)
})
const keep=async(mode,fn)=>{
  try{
    const db=await store()
    return await new Promise((done,no)=>{const r=fn(db.transaction('minis',mode).objectStore('minis'));r.onsuccess=()=>done(r.result);r.onerror=()=>no(r.error)})
  }catch{return null}
}
const notes=key=>{try{return JSON.parse(localStorage.getItem(key))??{}}catch{return {}}}
const note=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value))}catch{}}

const digest=text=>{let a=5381;for(let i=0;i<text.length;i++)a=(a*33^text.charCodeAt(i))>>>0;return a.toString(36)}
// The server knows every file of a land. A plain web host does not, so there
// only build.js is watched.
let asks=true
const text=async id=>{
  try{const r=await fetch(new URL('../../'+id+'/build.js',import.meta.url),{cache:'no-cache'});return r.ok&&{hash:'t'+digest(await r.text())}}catch{return false}
}
// What the game itself found, for when the server has no list.
const found=async()=>{
  await findPlaces()
  return Object.fromEntries(lands.map(({id})=>[id,placesIn(id).map(q=>({...q,slug:q.id.split('/')[1],about:q.place}))]))
}
export async function versions(){
  const out={}
  let listed
  if(asks)try{
    const r=await fetch(new URL('../../../api/lands',import.meta.url))
    const all=r.ok&&(await r.json())?.lands
    if(all){
      for(const [id,l] of Object.entries(all))out[id]={hash:'s'+l.hash,own:!!l.mini}
      if(Object.values(all).some(l=>Array.isArray(l.places))){
        listed=Object.fromEntries(Object.entries(all).map(([id,l])=>[id,l.places]))
        // One that was made a minute ago can be visited too.
        for(const [id,list] of Object.entries(listed))for(const q of list??[]){
          if(q?.hash)out[id+'/'+q.slug]={hash:'s'+q.hash}
          if(!known(id+'/'+q.slug))addPlace(id+'/'+q.slug,q)
        }
      }
    }else asks=false
  }catch{return {}}
  setPlaces(listed??await found())
  // Without a list only each build.js is watched.
  await Promise.all([...asks?[]:lands,...places()].filter(l=>!out[l.id]).map(async l=>{const v=await text(l.id);if(v)out[l.id]=v}))
  return out
}

// A frame has its own modules, storage and page, so a fresh copy of the land
// is read every time and nothing it does reaches the game.
function harvest(id){
  return new Promise((done,no)=>{
    const frame=document.createElement('iframe')
    frame.setAttribute('aria-hidden','true');frame.tabIndex=-1
    frame.style.cssText='position:fixed;left:-20px;top:0;width:8px;height:8px;border:0;visibility:hidden;pointer-events:none'
    const end=(fn,value)=>{clearTimeout(late);delete window.__miniLand;frame.remove();fn(value)}
    const late=setTimeout(()=>end(no,Error('took too long')),45000)
    window.__miniLand={done:value=>end(done,value),fail:e=>end(no,Error(String(e)))}
    const file=JSON.stringify(new URL('island-harvest.js',import.meta.url).href)
    // Silence it first: no saving, no sound, no server, no notes, no surface pictures.
    frame.srcdoc=`<!doctype html><script>
      Storage.prototype.setItem=Storage.prototype.removeItem=Storage.prototype.clear=()=>{}
      HTMLMediaElement.prototype.play=()=>Promise.resolve();window.AudioContext=window.webkitAudioContext=undefined
      console.log=console.info=console.warn=console.error=()=>{}
      window.alert=window.confirm=window.prompt=window.open=()=>null
      const get=window.fetch;window.fetch=(a,b)=>/\\/art\\/real\\/|\\/api\\//.test(a?.url??a)||b?.method&&b.method!=='GET'?Promise.reject(Error('not here')):get(a,b)
    <\/script><script type="module">
      const {done,fail}=parent.__miniLand
      try{done(await (await import(${file})).harvest(${JSON.stringify(id)}))}catch(e){fail(e.stack??e)}
    <\/script>`
    document.body.append(frame)
  })
}

let skin
// Flat faces, a little darker underneath, and windows and lamps that glow at night.
function material(){
  if(skin)return skin
  skin=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true})
  skin.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{nightfall:evening.nightfall,afterglow:evening.afterglow})
    shader.vertexShader='attribute float glow;varying float lit;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlit=glow;')
    shader.fragmentShader='uniform float nightfall,afterglow;varying float lit;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nvec3 warm=mix(vec3(1.),vec3(1.5,.92,.42),max(afterglow,nightfall));\ntotalEmissiveRadiance+=diffuseColor.rgb*(.16*(1.-nightfall)+warm*lit*(.15+.5*afterglow+1.*nightfall));')
  }
  return skin
}
// Metres in the land to metres on the map. Paving and lawns lie almost on top
// of each other, so the first few centimetres are spread apart.
const rise=(y,up)=>.07+Math.min(Math.max(y,-.2),.15)*1.2+y*up
export function shape(l,data){
  const group=new T.Group(),[x,z]=origin(l),k=l.land?l.r/80:scales[l.id]??mini,up=k*(l.land?1.7:tall[l.id]??1.35),base=l===hub?cityLevel-.05:l.id==='brooke'?1.2:altitude(x,z)
  const n=data.at.length/3,pos=new Float32Array(n*3),color=new Float32Array(n*3),glow=new Float32Array(n),c=new T.Color(),grey=new T.Color()
  let top=0
  // Piers and beach things follow the shore down to the sea.
  const spin=l.id==='brooke'?0:turn(l.land?.id??l.id),c1=Math.cos(spin),s1=Math.sin(spin)
  const sink=(u,v)=>v<38||l.land||l.id==='brooke'?0:Math.min(0,Math.max(.12,altitude(x+(u*c1+v*s1)*k,z+(v*c1-u*s1)*k))-base)
  for(let i=0;i<n;i++){
    const y=rise(data.at[i*3+1],up)+sink(data.at[i*3],data.at[i*3+2]),t=Math.floor(i/3)*4
    pos.set([data.at[i*3]*k,y,data.at[i*3+2]*k],i*3);top=Math.max(top,y)
    c.setRGB(data.tone[t],data.tone[t+1],data.tone[t+2])
    // The island is seen through haze. Bright paint is calmed to sit in it.
    const m=c.r*.3+c.g*.59+c.b*.11
    c.lerp(grey.setRGB(m,m,m),.18);color.set([c.r,c.g,c.b],i*3);glow[i]=data.tone[t+3]
  }
  if(n){
    const g=new T.BufferGeometry()
    for(const [name,list,w] of [['position',pos,3],['color',color,3],['glow',glow,1]])g.setAttribute(name,new T.BufferAttribute(list,w))
    g.computeVertexNormals()
    const m=new T.Mesh(g,material());m.castShadow=m.receiveShadow=true;m.userData.disposeGeometry=true;group.add(m)
  }
  if(data.trees.length){
    const {plant,meshes}=grove()
    for(const [kind,x,y,z,w,h,color] of data.trees){plant(kind,x*k,rise(y,up)-.08+sink(x,z),z*k,w*k*1.1,h*up,color);top=Math.max(top,(y+h)*up)}
    group.add(meshes())
  }
  group.position.set(x,base,z);group.rotation.y=spin
  group.userData.top=base+top
  return group
}
// The land's own ground, fading out into the country around it.
export function patch(l,hex){
  const [x,z]=origin(l),size=l.land?l.r*1.25/23.5:1,rings=[0,4,8,12,15,18,21,23.5],n=48,pos=[],tone=[],index=[],c=new T.Color('#'+hex)
  const m=c.r*.3+c.g*.59+c.b*.11;c.lerp(new T.Color(m,m,m),.12)
  for(const [j,r] of rings.entries())for(let i=0;i<n;i++){
    const a=i*Math.PI*2/n,q=r*size*(1+.07*Math.sin(a*3+x)+.05*Math.sin(a*7-z)),u=x+Math.cos(a)*q,v=z+Math.sin(a)*q,y=altitude(u,v)
    pos.push(u,y+.05,v)
    const k=.93+.07*Math.sin(u*1.7+Math.sin(v*1.3)*2)
    tone.push(c.r*k,c.g*k,c.b*k,(1-T.MathUtils.smoothstep(r,14,23.4))*T.MathUtils.smoothstep(y,.75,1.35)*.88)
    if(j){const p=(j-1)*n,e=(i+1)%n;index.push(p+i,p+e,j*n+i,j*n+i,p+e,j*n+e)}
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(tone,4))
  g.setIndex(index);g.computeVertexNormals()
  const mesh=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1}))
  mesh.receiveShadow=true;mesh.renderOrder=2;mesh.userData.disposeGeometry=mesh.userData.disposeMaterial=true
  return mesh
}

const seenKey='chris.map.seen',tryKey='chris.map.trying'
const idle=()=>new Promise(r=>typeof requestIdleCallback==='function'?requestIdleCallback(()=>r(),{timeout:1500}):setTimeout(r,250))
// show(land, data, own) is called whenever a land has something new to draw.
// own is set when its owner wrote a mini.js, which then replaces the model.
export function watchLands(show){
  const plan=layout(),drawn={},news=new Set(),fails=new Set()
  let seen=notes(seenKey),working=false,next=0,over=false
  async function look(){
    if(working)return
    working=true
    try{
      const now=await versions()
      for(const l of [...lands,...places()]){
        // The island was laid out again, and somebody else watches now.
        if(over||plan!==layout())return
        const {hash,own}=now[l.id]??{},id=version+hash
        if(!hash||drawn[l.id]===hash||fails.has(l.id+id))continue
        let data=await keep('readonly',s=>s.get(l.id))
        if(data?.id!==id){
          const tries=notes(tryKey)
          // A land that froze the page twice is left alone until it changes.
          if(tries[l.id+id]>1){fails.add(l.id+id);continue}
          await idle()
          note(tryKey,{...tries,[l.id+id]:(tries[l.id+id]??0)+1})
          const calm=()=>note(tryKey,{})
          addEventListener('pagehide',calm,{once:true})
          try{data={...await harvest(l.id),id}}
          catch(e){fails.add(l.id+id);console.warn('[map] '+l.id+' could not be drawn: '+e.message);continue}
          finally{calm();removeEventListener('pagehide',calm)}
          // A broken build is shown as it last worked.
          if(data.error&&drawn[l.id]){fails.add(l.id+id);continue}
          if(!data.error)await keep('readwrite',s=>s.put(data,l.id))
        }
        if(over)return
        drawn[l.id]=hash
        await show(l,data,own&&hash)
        if(!seen[l.id]||seen[l.id][0]!==hash[0]){seen[l.id]=hash;note(seenKey,seen)}
        else if(seen[l.id]!==hash)news.add(l.id)
        else news.delete(l.id)
      }
    }finally{working=false;next=performance.now()+6000}
  }
  return {
    // Called on every frame of the map.
    tick(){if(!over&&!working&&performance.now()>next)look().catch(e=>console.warn('[map]',e))},
    stop(){over=true},
    isNew:id=>news.has(id),
    look(id){if(news.delete(id)){seen[id]=drawn[id];note(seenKey,seen)}}
  }
}
