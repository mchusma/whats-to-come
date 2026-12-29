import {openGround} from './navigation.js'
import {roadsFrom,stopOf,stops} from './region.js'

// A block is 24 metres between street centres. The boardwalk, the playable
// lots and the boat all use the same coordinates, with the ocean to the south.
export const columns=6, pitch=24
export const plots=Array.from({length:18},(_,id)=>{
  const row=Math.floor(id/columns),col=id%columns
  return {id,x:(col-2.5)*pitch,z:-74-row*pitch,row,col,
    name:['Bayside','Palm Street','The Heights'][row]+' '+(col+1)}
})
export const projects={
  homes:{name:'Courtyard homes',short:'Homes',icon:'home',activity:'Meet a neighbor',
    description:'Room for 18. A grove or market next door opens a garden floor for 12 more.'},
  grove:{name:'Citrus grove',short:'Grove',icon:'fruit',activity:'Pick oranges',
    description:'Pick oranges. A market on the next block opens a juice stand.'},
  market:{name:'Ferry market',short:'Market',icon:'fruit',activity:'Visit the market',
    description:'Share lunch at the stalls. Add a neighboring grove for fresh juice.'},
  stage:{name:'Shell theater',short:'Theater',icon:'spark',activity:'Put on a show',
    description:'Light up the shell and invite the neighborhood to a sky show.'},
  lab:{name:'Tide lab',short:'Tide lab',icon:'fish',activity:'Explore the tide pool',
    description:'Help the reef grow and release a school of fish into the harbor.'},
  tower:{name:'Sky gardens',short:'Tower',icon:'seed',activity:'Ride to the roof',
    description:'36 residents and a rooftop lookout. A grove or market brings in 12 more.'}
}
export const kinds=Object.keys(projects)
const initial=[
  'homes',null,'market',null,'lab','grove',
  'grove','homes',null,'homes',null,'homes',
  'homes',null,'tower','tower','stage',null
]
export function readPlan(saved){
  return plots.map(({id})=>{
    const type=saved?.[id]
    return type===null||kinds.includes(type)?type:initial[id]
  })
}
export function adjacent(id){
  const {row,col}=plots[id]
  return plots.filter(p=>Math.abs(p.row-row)+Math.abs(p.col-col)===1).map(p=>p.id)
}
export function blockInfo(plan,id){
  const kind=plan[id],near=adjacent(id).map(i=>plan[i])
  const homes=kind==='homes'||kind==='tower'
  const garden=homes&&(near.includes('grove')||near.includes('market'))
  const juice=kind==='market'&&near.includes('grove')
  const residents=(kind==='homes'?18:kind==='tower'?36:0)+(garden?12:0)
  return {kind,garden,juice,residents}
}
export function census(plan){
  let residents=0,served=0,stands=0,places=0
  for(const {id} of plots){
    const b=blockInfo(plan,id)
    residents+=b.residents
    if(b.kind)places++
    if(b.garden)served+=b.residents
    if(b.juice)stands++
  }
  return {residents,served,stands,places}
}
// Keep the draft separate so hover, cancel and visiting a lot cannot alter a save.
export function proposal(plan,id,kind){
  if(!plots[id]||kind!==null&&!kinds.includes(kind))throw new RangeError('Unknown project')
  const next=plan.slice()
  next[id]=kind
  return next
}

const px=50
export const mapPoint=(x,z)=>[800+x*px,612+(z+62)*px]
export const metres=([x,y])=>[(x-800)/px,(y-612)/px-62]
const box=(x,z,rx,rz)=>[mapPoint(x-rx,z-rz),mapPoint(x+rx,z-rz),mapPoint(x+rx,z+rz),mapPoint(x-rx,z+rz)]
const point=(id,action,x,z,icon)=>{const [u,v]=mapPoint(x,z);return {id,action,x:u,y:v,icon}}
const landing=[
  point('duffy','Drive a Duffy',0,-53.7,'sail'),point('club','Choose your boat',-10.6,-61.1,'home'),
  point('banana','Try a frozen banana',10.6,-61.1,'fruit'),
  point('morning','Join the run',-18.07,-63.43,'foot'),
  point('welcome','Light the harbor',-2.392,-59.284,'spark'),
]
// Where the island's roads meet Balboa. Two leave along the promenade and one
// goes up through the houses to the middle of the island.
export const gates=[
  {to:'harrison',x:-71,z:-61.6,d:[-1,0]},{to:'cole',x:71,z:-61.6,d:[1,0]},{to:'chris',x:0,z:-131.5,d:[0,-1]}
]
// A neighborhood of Brooke's is inland too, up the next street over.
export const allGates=()=>[...gates,...roadsFrom('newport').slice(3).map(({to,d})=>({to,x:d[0]>0?24:-24,z:-131.5,d:[0,-1]}))]
const roads=()=>allGates().map(({to,x,z})=>({...point('to-'+to,'Walk to '+stopOf(to).name,x,z,'arrow'),to}))
const locals=[
  {...point('skipper','Talk to Kai',-4.65,-62.4,'chat'),name:'Kai',sprite:5,route:[mapPoint(-8,-62),mapPoint(-2,-63.5),mapPoint(-5.6,-60.3)]},
  {...point('pip','Talk to Pip',5.6,-62,'chat'),name:'Pip',sprite:3,route:[mapPoint(8,-62),mapPoint(4,-64),mapPoint(2.8,-61)]}
]
// Front doors and the two sidewalks around each block stay open after every
// edit. People can cross a lawn, and take the central path through a grove.
export function districtGround(plan,extra=[]){
  const holes=[box(-10.6,-58,3.15,2.77),box(10.6,-58,3.15,2.77)]
  for(const {id,x,z} of plots){
    const kind=plan[id]
    if(!kind)continue
    if(kind==='grove'){
      for(const sign of [-1,1])holes.push(box(x+sign*4.84,z,3.56,6.86))
    }else holes.push(box(x,z-.9,8.05,6.9))
  }
  // Things Brooke built, measured from the middle of the boardwalk.
  for(const {x,z,w,d,turn=0} of extra){
    const c=Math.cos(turn),s=Math.sin(turn),u=w/2+.35,v=d/2+.35
    holes.push([[-u,-v],[u,-v],[u,v],[-u,v]].map(([a,b])=>mapPoint(x+a*c-b*s,z-62+a*s+b*c)))
  }
  // Extend the seawall past the play area. The invisible back of a wall
  // cannot become a shortcut from the club to the end of the launch.
  for(const sign of [-1,1])holes.push(box(39.69*sign,-53.6,38,5))
  const ground=openGround(0,0,holes,box(0,-93.1,74.3,41.3))
  function project(point){
    let [x,z]=metres(point)
    // Tap on water beside the dock to approach the nearest edge of the
    // planks. Away from the dock stay on the promenade, clear of kiosks.
    if(z>-58.6&&Math.abs(x)>1.69){
      if(Math.abs(x)-1.69<Math.min(z+58.6,6.8))x=Math.sign(x)*1.69
      else z=-58.6
    }
    const dx=Math.abs(x)-10.6
    if(z>-60.77&&Math.abs(dx)<3.15){
      if(z+60.77<3.15-Math.abs(dx))z=-60.77
      else x=Math.sign(x)*(10.6+Math.sign(dx||1)*3.15)
    }
    return ground.project(mapPoint(x,z))
  }
  return {...ground,project,route:(from,to)=>ground.route(project(from),project(to))}
}
export function placesFor(plan){
  const points=[...landing.map(p=>({...p})),...roads()]
  for(const {id,x,z} of plots){
    const kind=plan[id],type=projects[kind]
    const activity=blockInfo(plan,id).juice?'Press fresh juice':type?.activity
    points.push({...point('lot'+id,activity||'Build here',x,z+7.08,type?.icon||'build'),lot:id})
  }
  return points
}
// Named stopping points stay on public paths, including after a rebuild.
export function boardwalkStart(near){
  if(near==='morning')return mapPoint(-16.75,-63.24)
  if(near==='banana'||near==='club')return mapPoint((near==='banana'?10.6:-10.6)+.87,-63.05)
  if(near==='palm')return mapPoint(plots[7].x,plots[7].z+8.2)
  return mapPoint(0,-62)
}
export function newportWorld(plan){
  return {name:stops.newport.name,id:'newport',west:true,spawn:boardwalkStart(),
    people:locals,ground:districtGround(plan),places:placesFor(plan),
    course:[[-30,-63],[-48,-86],[-12,-110],[24,-126],[50,-101],[46,-64],[0,-62]].map(p=>mapPoint(...p))}
}

