import {land,lands,gates as sides,middle,turn} from '../../../shared/lands.js'

// The six lands, by the id the game saves. Brooke Land grew out of the older
// 'newport' world, so it keeps that id in saves and links.
export const gameId=id=>id==='brooke'?'newport':id
export const landId=id=>id==='newport'?'brooke':id
export const stops=Object.fromEntries(lands.map(({id,name,place,color})=>[gameId(id),{id:gameId(id),land:id,name,place,color}]))
// Neighborhoods inside a land, by '<land>/<folder>', the same id everywhere.
export const places={}
const slug=/^([a-z]+)\/([a-z0-9][a-z0-9-]*)$/
const text=(value,or)=>typeof value==='string'&&value.trim()?value.trim().slice(0,80):or
const across=n=>Number.isFinite(+n)?Math.max(-1,Math.min(1,+n)):0
export function addPlace(id,info){
  const [,owner,folder]=slug.exec(id)??[],home=owner&&land(owner)
  if(!home)return
  const {name,about,at,weather,color,roads,coast}=info&&typeof info==='object'?info:{}
  return places[id]={id,land:owner,main:gameId(owner),name:text(name,folder.split('-').map(w=>w[0]?.toUpperCase()+w.slice(1)).join(' ')),
    place:text(about,home.name),color:text(color,home.color),at:[across(at?.[0]),across(at?.[1]??-.5)],
    weather:text(weather)?.toLowerCase(),roads:roads&&typeof roads==='object'?roads:{},coast:coast===true}
}
const own=(list,id)=>Object.hasOwn(list,id)?list[id]:undefined
export const known=id=>!!(own(stops,id)??own(places,id))
// A place nobody has described yet still gets a name, so it can be drawn.
export const stopOf=id=>own(stops,id)??own(places,id)??addPlace(String(id),{})
export const placesIn=id=>Object.values(places).filter(p=>p.main===gameId(id))
// The main land a place belongs to. A land is its own.
export const mainOf=id=>own(places,id)?.main??id

// Which roads leave, and which way: [x, z], length 1. A land has its three
// neighbors, then its neighborhoods between them. A neighborhood goes south to
// its own land, and where its place.json says: "roads": {"west": "harrison"}.
const ways={west:[-1,0],east:[1,0],north:[0,-1]},slant=[[.7071,-.7071],[-.7071,-.7071]]
export function roadsFrom(id,coast=own(places,id)?.coast){
  const p=own(places,id)
  if(!p){
    const inner=placesIn(id).slice(0,2),swap=inner.length===1&&inner[0].at[0]<0||inner.length===2&&inner[0].at[0]<inner[1].at[0]
    return [...sides(landId(id)).map(g=>({to:gameId(g.to),d:g.way})),...inner.map((q,i)=>({to:q.id,d:slant[+(swap!==!!i)]}))]
  }
  const named=Object.entries(ways).flatMap(([way,d])=>{
    const to=gameId(own(p.roads,way))
    return typeof to==='string'&&to!==id&&to!==p.main&&known(to)?[{to,d}]:[]
  })
  // With a beach the south is water, so the road home goes over the hills.
  return coast?[{to:p.main,d:ways.north},...named.filter(r=>r.d!==ways.north)]:[{to:p.main,d:[0,1]},...named]
}
export const nearby=id=>roadsFrom(id).map(r=>r.to)
// Someone who comes from a place with no road here arrives where its land does.
export function bearing(from,to){
  const list=roadsFrom(from),road=list.find(r=>r.to===to)??list.find(r=>r.to===mainOf(to))
  return (road??(own(places,from)?list[0]:list[2])).d
}
// Where somewhere is on the island map: [x, z]. A place sits inside its slice.
export function mapSpot(id){
  const p=own(places,id),home=land(landId(p?.main??id)),[x,z]=home.at
  if(!p)return home.at
  const a=turn(home.id),u=p.at[0]*18,v=p.at[1]*Math.hypot(x-middle[0],z-middle[1])*.6
  return [x+u*Math.cos(a)+v*Math.sin(a),z-u*Math.sin(a)+v*Math.cos(a)]
}
// The weather of a neighborhood can lean its own way, like "autumn".
export const climate=id=>own(places,id)?.weather??landId(mainOf(id))

// A family member can rename their land in its world.json.
export function rename(named){
  for(const {id,name} of named)if(stops[gameId(id)]&&name)land(id).name=stops[gameId(id)].name=String(name)
}
// Someone in an older town wakes up in the middle of the island, and someone in
// a neighborhood that is gone wakes up in its land.
export const placed=id=>known(id)?id:Object.hasOwn(stops,gameId(String(id).split('/')[0]))?gameId(String(id).split('/')[0]):'chris'

// Finds the neighborhoods. The server lists them. Without one, or on someone
// else's screen, these are tried by name, and so is any id passed in.
const usual=['brooke/stars-hollow']
let finding
export const findPlaces=(...ids)=>finding??=find(ids)
async function find(ids){
  const base=new URL('../../../',import.meta.url),read=path=>fetch(new URL(path,base),{signal:AbortSignal.timeout(4000)}).then(r=>r.ok?r.json():null).catch(()=>null)
  const listed=(await read('api/lands'))?.lands,found=Object.values(listed??{}).some(l=>l.places)
  if(found){
    for(const [owner,l] of Object.entries(listed))for(const p of l.places??[])addPlace(owner+'/'+p.slug,p)
    return places
  }
  await Promise.all([...new Set([...usual,...ids])].filter(id=>slug.test(id??'')).map(async id=>{
    const info=await read('worlds/'+id+'/place.json')
    if(info)addPlace(id,info)
  }))
  return places
}
