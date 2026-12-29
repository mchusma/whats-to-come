// Opens a family member's build.js and gives it the island: things to build
// with, people, taps and the clock. A mistake in there stops only itself.
import * as T from './vendor/three.js'
import {clay} from '../../../shared/clay.js'
import {give as carry,passport,landError} from '../../../shared/travel.js'
import {sunPhase} from './daylight.js'
import {landId,mainOf,stopOf} from './region.js'
import {point,local} from './land-ground.js'
import {boxesOf,reach,gap} from './land-solids.js'
import {landPerson,strollers} from './land-people.js'
import {natureFor} from './land-nature.js'
import {realFor} from './land-real.js'
import {streetFor} from './land-street.js'
import {weather} from './weather.js'
import {blocksFor,loadBlocks} from './blocks.js'

const number=(n,or)=>Number.isFinite(+n)?+n:or
// quiet: build it without a player, for a picture of the land. base: a folder to
// read build.js from instead. root is the Group a land builds into. change() runs when the walkable ground
// or the list of things to tap is different.
export function landHost({id,root,s,hero,notify,save,change,terrain,ownGround=true,quiet=false,base}){
  const url=new URL(base??'../../'+landId(id)+'/',import.meta.url)
  const everys=[],touches=[],uses=[],solids=[],people=[],crowds=[]
  const you=new T.Vector3()
  let live=true,told=false,time=0,eye=null,tint=null,look=null,check=1,stale=false,expected=[NaN,NaN]
  const name=()=>stopOf(id).name
  if(quiet)notify=save=()=>{}
  function fail(e,where=''){
    api.error??=e
    if(quiet)return
    console.warn('['+landId(id)+'] '+where,e)
    if(!live||told)return
    told=true
    notify('Something in '+name()+' stopped working. The rest is fine.')
    landError((where?where+': ':'')+(e?.stack||e?.message||e))
  }
  // Runs their code. After an error it never runs again.
  function guard(fn,where,off){
    if(typeof fn!=='function')return ()=>{}
    let ok=true
    const broken=e=>{ok=false;off?.();fail(e,where)}
    return (...args)=>{
      if(!ok||!live)return
      try{
        const out=fn(...args)
        if(typeof out?.catch==='function')out.catch(broken)
        return out
      }catch(e){broken(e)}
    }
  }
  const drop=(list,item)=>()=>{const i=list.indexOf(item);if(i>=0)list.splice(i,1)}
  // Bundle a run of solid() calls into one new walking map.
  const moved=()=>{if(stale)return;stale=true;queueMicrotask(()=>{stale=false;if(live)change()})}
  function solid(thing,z,width=1,depth=width){
    const item=thing?.isObject3D?{thing,boxes:boxesOf(thing,root),was:thing.matrixWorld.clone()}
      :{boxes:[{x:number(thing,0),z:number(z,0),w:number(width,1),d:number(depth,1),top:3}]}
    solids.push(item);moved()
    return ()=>{drop(solids,item)();moved()}
  }
  // Ground to stand on over the water, or up on something.
  function walkOn(thing,list){
    const item={thing,list,boxes:[],was:thing.matrixWorld.clone()}
    item.decks=decksOf(item)
    solids.push(item);moved()
    return ()=>{drop(solids,item)();moved()}
  }
  function decksOf({thing,list}){
    thing.updateWorldMatrix(true,false);root.updateWorldMatrix(true,false)
    const m=new T.Matrix4().copy(root.matrixWorld).invert().multiply(thing.matrixWorld),e=m.elements,at=new T.Vector3()
    const sx=Math.hypot(e[0],e[2]),sy=Math.hypot(e[4],e[5],e[6]),sz=Math.hypot(e[8],e[10]),turn=Math.atan2(e[2],e[0])
    return list.map(q=>{
      at.set(number(q.x??0,0),0,number(q.z??0,0)).applyMatrix4(m)
      return {x:at.x,z:at.z,w:q.w*sx,d:q.d*sz,turn:turn-(q.turn??0),y:[q.y??0].flat().map(y=>at.y+y*sy),rise:(q.rise??0)*sy}
    })
  }
  function walk(x=0,z=0,width=4,depth=width,{turn=0,y=0,rise=0}={}){
    const ends=[y].flat().slice(0,2).map(n=>number(n,0)),deck={x:number(x,0),z:number(z,0),w:Math.max(.5,number(width,4)),d:Math.max(.5,number(depth,4)),turn:-number(turn,0),y:ends.length?ends:[0],rise:number(rise,0)}
    const item={boxes:[],decks:[deck]}
    solids.push(item);moved()
    return ()=>{drop(solids,item)();moved()}
  }
  // A shy button gives way to any other in reach, so a pet at your side never hides one.
  function use(thing,label,fn,distance=4,shy=false){
    const item={id:'use'+uses.length+'-'+Math.random().toString(36).slice(2,7),use:true,shy:shy===true,thing,action:String(label??'Look'),icon:'spark',reach:number(distance,4),x:800,y:612,gap:Infinity,seen:false}
    const off=()=>{drop(uses,item)();moved()}
    item.run=guard(fn,'use '+item.action,off)
    uses.push(item);track(item);moved()
    return off
  }
  function track(item){
    const p=reach(item.thing,root)
    item.seen=!!p&&Number.isFinite(p.x)&&Number.isFinite(p.z)
    if(!item.seen){item.gap=Infinity;return}
    ;[item.x,item.y]=point(p.x,p.z)
    item.lift=p.y??1.2
    item.gap=gap(p,you.x,you.z)
  }
  function touch(thing,distance,fn){
    if(typeof distance==='function')[fn,distance]=[distance,2]
    const item={thing,distance:number(distance,2),armed:true}
    const off=drop(touches,item)
    item.run=guard(fn,'touch',off)
    touches.push(item)
    return off
  }
  function person(options={}){
    const special=options?.like&&blocks.character(options.like,options.x,options.z,options)
    if(special)return special
    const p=landPerson(people.length,options,guard)
    people.push(p);moved()
    return {
      get position(){const [x,z]=local([p.x,p.y]);return new T.Vector3(x,0,z)},
      go(x,z){p.path=[];p.route=[point(number(x,0),number(z,0))];p.index=0;p.wait=0},
      say(...lines){p.says=lines.flat()},
      remove(){drop(people,p)();moved()}
    }
  }
  const clock={
    get minutes(){return s.minutes%1440},
    get night(){return sunPhase(s.minutes).night},
    get gold(){return sunPhase(s.minutes).gold}
  }
  const heroApi={
    position:you,
    go(x,z){
      ;[hero.x,hero.y]=api.ground.project(point(number(x,you.x),number(z,you.z)))
      sync()
    }
  }
  function sync(){
    const [x,z]=local([hero.x,hero.y])
    you.x=x;you.z=z;expected=[x,z]
  }
  const planted=new T.Group()
  planted.position.copy(root.position)
  root.parent?.add(planted)
  const nature=natureFor({root,planted,solid})
  const street=streetFor({land:landId(mainOf(id)),root,planted,solid}),real=realFor(landId(mainOf(id)))
  let grown=false
  // Kits also get the street, so its furniture is packed in one place.
  const tools={street:street.api},blocks=blocksFor({root,planted,tools,solid,walk:walkOn,use,guard,changed:()=>{grown=true}})
  const say=text=>notify(String(text),Math.max(2600,1200+String(text).length*62))
  const kit={
    T,scene:root,hero:heroApi,clay,solid,use,touch,person,clock,say,passport,
    every:fn=>{const run=guard(fn,'every',()=>drop(everys,run)());everys.push(run);return drop(everys,run)},
    crowd(n,loop){const g=strollers(crowds.length,Math.min(240,Math.max(0,number(n,8))),loop);crowds.push(g);return drop(crowds,g)},
    sky(options){tint=options?{color:options.color,fog:options.fog}:null},
    land:{ground(options){if(live)terrain?.(typeof options==='string'?{kind:options}:options??{})},walk},
    nature:nature.api,weather:quiet?{...weather,set:()=>true}:weather,blocks:blocks.api,real,
    view(fn){eye=typeof fn==='function'?guard(fn,'view',()=>{eye=null}):null},
    give(thing){if(quiet)return;carry(thing);say((thing?.icon?thing.icon+' ':'')+(thing?.name||'Something new')+' is in your bag')},
    page(file){if(quiet)return;save();location.href=new URL(String(file),url).href},
    road:{width:6,from:22,to:74},
    get time(){return time}
  }
  Object.defineProperties(tools,Object.getOwnPropertyDescriptors(kit))
  const api={
    people,uses,crowds,say,sync,kit,
    get boxes(){return solids.flatMap(i=>i.boxes)},
    get decks(){return solids.flatMap(i=>i.decks??[])},
    get look(){return look},get tint(){return tint},get eye(){return eye},
    get busy(){return everys.length>0||blocks.busy},
    // True once after a plant or a stone appeared or moved.
    get grown(){const was=grown;grown=false;return was},
    get height(){return Number.isFinite(you.y)?you.y:0},
    ground:null,error:null,planted,
    // Packs everything once in its plain far shape, wherever the camera is.
    settle(){
      const far=new T.PerspectiveCamera()
      far.position.set(1e5,1e5,1e5);far.updateMatrixWorld()
      root.updateMatrixWorld(true)
      nature.tick(1,far.position);street.tick(far,0,1);blocks.tick(far,1,0,clock)
    },
    // Furniture is packed by how far the camera is from it.
    dress(camera,dt){
      if(!live)return
      if(street.tick(camera,time,dt))grown=true
      if(blocks.tick(camera,dt,time,clock))grown=true
    },
    // from: a newer copy of the folder, once its files have changed.
    async open(from){
      sync()
      let module
      await loadBlocks()
      try{module=await import(new URL('build.js',from?new URL(from,import.meta.url):url).href)}
      catch(e){
        // Balboa stands on its own until Brooke adds something.
        if(!live||(!ownGround&&/fetch|load|import/i.test(e.message)&&!(e instanceof SyntaxError)))return
        fail(e,'build.js');return
      }
      if(!live)return
      look=module.look&&typeof module.look==='object'?module.look:null
      try{
        if(typeof module.build!=='function')throw new Error('build.js needs to export a build function')
        await module.build(kit)
      }catch(e){
        // Half a land is worse than an empty one.
        if(live)clear()
        fail(e,'build')
      }
      if(live)change()
    },
    // Before drawing: their moving parts, then whatever you walked up to.
    tick(dt,paused){
      if(!live)return
      sync()
      time+=dt
      if(nature.tick(dt,you))grown=true
      for(const run of [...everys])run(dt,time)
      if(Math.abs(you.x-expected[0])+Math.abs(you.z-expected[1])>.01)heroApi.go(you.x,you.z)
      if(!paused){
        for(const item of [...touches]){
          const p=reach(item.thing,root)
          if(!p){item.armed=true;continue}
          const d=gap(p,you.x,you.z)
          if(item.armed&&d<=item.distance){item.armed=false;item.run()}
          else if(d>item.distance*1.15+.3)item.armed=true
        }
        for(const item of uses)track(item)
      }
      if((check-=dt)<0){
        check=.7
        let different=false
        for(const item of [...solids]){
          if(!item.thing)continue
          let there=item.thing
          while(there&&there!==root)there=there.parent
          if(there)item.stood=true
          else if(item.stood){drop(solids,item)();different=true;continue}
          item.thing.updateWorldMatrix(true,false)
          if(there&&!item.was.equals(item.thing.matrixWorld)){
            item.was.copy(item.thing.matrixWorld);if(item.list)item.decks=decksOf(item);else item.boxes=boxesOf(item.thing,root);different=true
          }
        }
        if(different)moved()
      }
    },
    close(){
      live=false
      clear()
      root.removeFromParent();planted.removeFromParent()
    }
  }
  function clear(){
    for(const list of [everys,touches,uses,solids,people,crowds])list.length=0
    eye=tint=null;you.y=0
    blocks.clear();release(root);nature.clear();street.clear();terrain?.({})
  }
  return api
}
// Everything a land put on the graphics card goes when you leave.
export function release(root){
  const gone=new Set()
  root.traverse(m=>{
    m.isInstancedMesh&&m.dispose()
    m.isLight&&m.dispose?.()
    if(m.geometry&&!m.geometry.userData.shared)gone.add(m.geometry)
    m.skeleton&&gone.add(m.skeleton)
    for(const material of [m.material].flat())if(material&&!material.userData.shared){
      gone.add(material)
      for(const [name,value] of Object.entries(material))if(value?.isTexture&&name!=='envMap')gone.add(value)
      for(const {value} of Object.values(material.uniforms??{}))if(value?.isTexture)gone.add(value)
    }
  })
  for(const thing of gone)thing.dispose()
  root.clear()
}
