import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from '../web/vendor/three.js'
import {stops,places,addPlace,nearby,bearing,roadsFrom,placed,gameId,landId,mainOf,climate,stopOf,mapSpot} from '../web/region.js'
import {newportWorld,readPlan,gates,allGates,mapPoint} from '../web/neighborhood.js'
import {readContacts,visitorRecord} from '../web/locals.js'
import {townCrowd} from '../web/street-life.js'
import {landGround,point,local,radius,coast} from '../web/land-ground.js'
import {boxesOf} from '../web/land-solids.js'
import {landPerson,strollers} from '../web/land-people.js'
import {clay} from '../../../shared/clay.js'
import {design} from '../web/wardrobe.js'
import {realFor,realKind} from '../web/land-real.js'
import {pieceNamed} from '../web/land-street.js'
import {natureFor} from '../web/land-nature.js'
import {groundKind} from '../web/land-terrain.js'

test('six lands are joined by roads that lead both ways',()=>{
  assert.deepEqual(Object.keys(stops).sort(),['chris','cole','harrison','holden','newport','vivian'])
  assert.equal(gameId('brooke'),'newport')
  assert.equal(landId('newport'),'brooke')
  for(const id of Object.keys(stops))for(const to of nearby(id)){
    assert.ok(nearby(to).includes(id))
    const [a,b]=bearing(id,to),[c,d]=bearing(to,id)
    // Along the coast you leave west and arrive from the east. Both ends of a
    // road across the middle leave north.
    assert.ok(b===-1&&d===-1&&a===0&&c===0||a===-c&&Math.abs(a)===1&&b===0&&d===0)
  }
  assert.deepEqual(gates.map(g=>g.to).sort(),nearby('newport').sort())
})

test('every road out of Balboa can be walked',()=>{
  const {ground,spawn}=newportWorld(readPlan())
  for(const {x,z} of gates){
    const goal=mapPoint(x,z)
    assert.deepEqual(ground.route(spawn,goal).at(-1),goal)
  }
})

test('someone saved in a town that is gone wakes up in Chris Land and keeps their friends',()=>{
  assert.equal(placed('metro'),'chris')
  assert.equal(placed('constructor'),'chris')
  assert.equal(placed('newport'),'newport')
  const friend=visitorRecord(townCrowd(readPlan())[0],'newport')
  const [kept]=readContacts([{...friend,world:'coast'}])
  assert.equal(kept.id,friend.id)
  assert.equal(kept.world,'chris')
})

test('paths in a land go around what is solid, and never leave the circle',()=>{
  const ground=landGround()
  ground.set([{x:0,z:0,w:30,d:2,turn:.4},{x:9,z:14,w:4,d:4}])
  let at=point(0,20)
  const goal=point(0,-20),path=ground.route(at,goal)
  assert.ok(path.length>1)
  assert.ok(Math.hypot(path.at(-1)[0]-goal[0],path.at(-1)[1]-goal[1])<1)
  for(const next of path){
    const a=local(at),b=local(next)
    for(let i=1;i<=40;i++)assert.equal(ground.blocked(a[0]+(b[0]-a[0])*i/40,a[1]+(b[1]-a[1])*i/40),false)
    at=next
  }
  assert.ok(Math.hypot(...local(ground.project(point(200,-90))))<=radius+.02)
  assert.equal(ground.blocked(...local(ground.project(point(0,0)))),false)
})

test('solid things leave room under an arch',()=>{
  const root=new T.Group(),arch=new T.Group()
  for(const [x,y,w,h] of [[-3,1.5,1,3],[3,1.5,1,3],[0,3.4,7,.8]]){
    const part=new T.Mesh(new T.BoxGeometry(w,h,1));part.position.set(x,y,0);arch.add(part)
  }
  root.add(arch)
  const ground=landGround();ground.set(boxesOf(arch,root))
  assert.equal(ground.blocked(0,0),false)
  assert.equal(ground.blocked(3,0),true)
})

test('a neighbor wears what its owner asked for, and odd names get a steady pick',()=>{
  const build=o=>landPerson(0,{name:'Posy',...o},f=>f).build
  const b=build({shape:'bunny',color:'plum',style:'spotted',holding:'flower'})
  assert.deepEqual([b.shape,b.color,b.style,b.hat,b.holding],['bunny','plum','spotted',undefined,'flower'])
  assert.equal(build({hat:'',holding:'balloon'}).hat,undefined)
  assert.equal(build({hat:'',holding:''}).hat,'')
  const odd={shape:'toString',style:7,hat:{},holding:'constructor',color:'bananas'},made=build(odd)
  assert.deepEqual(made,build(odd))
  assert.ok(Object.hasOwn(clay.hats,made.hat)&&Object.hasOwn(clay.props,made.holding)&&Object.hasOwn(clay.styles,made.style)&&Object.hasOwn(clay.shapes,made.shape))
  assert.equal(made.color,undefined)
  for(const o of [{},b,made,build(null)])assert.ok(design(o.build??{...b,...o}).kind)
  assert.doesNotThrow(()=>landPerson(1,null,f=>f))
})

test('odd values from a family build still make a neighbor and a crowd',()=>{
  const p=landPerson(0,{name:'Posy',x:'nope',color:'#9b7be8',shape:'star',route:[[1,2],null,{x:3,z:4},['a',1]]},f=>f)
  assert.ok(Number.isFinite(p.x)&&Number.isFinite(p.y))
  assert.equal(p.route.length,2)
  assert.deepEqual([p.build.color,p.build.shape],['#9b7be8','star'])
  const {cast,walk}=strollers(0,40,[[0,0],[20,0],[20,20]])
  assert.equal(new Set(cast.map(c=>c.id)).size,40)
  for(const c of cast)for(const t of [0,9,300]){walk(c,t,.016);assert.ok(Math.hypot(c.x,c.z)<32)}
})

test('a word for a material or a street piece finds the nearest real one',()=>{
  assert.deepEqual(['Stone','roof','METAL','glass','grass','brick'].map(realKind),['limestone','rooftile','steel','glass','grass','brick'])
  assert.equal(realKind('constructor'),null)
  const real=realFor('test'),brick=real('brick','#a04030')
  assert.equal(real('brick','#a04030'),brick)
  assert.equal(brick.vertexColors,false)
  const warn=console.warn,notes=[]
  console.warn=t=>notes.push(t)
  try{assert.equal(real('banana').name,'real paint');real('banana');real('wood','nope')}finally{console.warn=warn}
  assert.equal(notes.length,2)
  assert.deepEqual(['lamp','cafe set','constructor'].map(pieceNamed),['lampHarbor','cafeSet',null])
})

test('plants follow the thing they were given as, and leave with it',()=>{
  const place=new T.Group(),root=new T.Group(),planted=new T.Group(),eye=new T.Vector3();place.add(root,planted)
  let stops=0
  const nature=natureFor({root,planted,solid:()=>stops++}),shown=()=>planted.children.reduce((n,m)=>n+m.count,0)
  const tree=nature.api.tree('a word nobody knows',3,4)
  nature.api.rock(.2,1,1);nature.tick(1,eye)
  assert.equal(stops,1)
  assert.equal(shown(),3)
  assert.equal(boxesOf(tree,root).length,1)
  tree.removeFromParent();nature.tick(1,eye);assert.equal(shown(),1)
  nature.clear();assert.equal(planted.children.length,0)
  assert.equal(groundKind('Dark soil'),'soil');assert.equal(groundKind('toString'),'meadow')
})

test('you can walk down to the water in every land, and not into it',()=>{
  const ground=landGround()
  for(let x=-78;x<=78;x+=13){
    const [u,v]=local(ground.project(point(x,120)))
    assert.ok(Math.abs(u-x)<.01&&v<coast(x)&&v>coast(x)-.5)
    const end=local(ground.route(point(0,14),point(x,120)).at(-1))
    assert.ok(Math.hypot(end[0]-u,end[1]-v)<.01)
  }
  // Hills to the north, and the other two roads still open.
  assert.ok(Math.abs(Math.hypot(...local(ground.project(point(0,-120))))-radius)<.01)
  for(const x of [-79,79])assert.deepEqual(local(ground.project(point(x,0))).map(n=>Math.round(n)),[x,0])
})

test('a pier can be walked to the end and back, and nobody steps off it',()=>{
  const ground=landGround(),home=[0,40]
  const deck=[{x:0,z:72,w:4,d:34,y:[0,1],rise:0},{x:12,z:86,w:22,d:3,turn:.2,y:1}]
  // The pier's own planks, and one railing.
  const boxes=[{x:0,z:72,w:4,d:34,top:1},{x:-2.2,z:75,w:.3,d:26,top:2}]
  ground.set(boxes,deck)
  const walk=(a,b)=>ground.route(point(...a),point(...b)).map(local)
  const out=walk(home,[21,87.8]),back=walk([21,87.8],home)
  assert.ok(Math.hypot(out.at(-1)[0]-21,out.at(-1)[1]-87.8)<.6,String(out))
  assert.ok(Math.hypot(back.at(-1)[0],back.at(-1)[1]-40)<.01)
  for(const path of [[home,...out],[[21,87.8],...back]])for(let i=1;i<path.length;i++)for(let t=0;t<=1;t+=.02){
    const x=path[i-1][0]+(path[i][0]-path[i-1][0])*t,z=path[i-1][1]+(path[i][1]-path[i-1][1])*t
    if(z>coast(x)+.7)assert.ok([[0,0],[.36,0],[-.36,0],[0,.36],[0,-.36]].some(([u,v])=>ground.height(x+u,z+v)!==null),x+' '+z)
  }
  assert.ok(Math.abs(ground.height(0,72)-.5)<.01)
  assert.equal(ground.height(0,20),null)
  // Water beside the pier leads to the pier, and without it to the beach.
  assert.ok(Math.abs(local(ground.project(point(6,75)))[0])<=2.06)
  ground.set([]);assert.ok(local(ground.project(point(0,80)))[1]<coast(0))
})

test('a neighborhood has a road to its own land, a name and hills instead of a beach',()=>{
  try{
    const id='brooke/stars-hollow'
    assert.equal(placed(id),'newport')
    assert.equal(addPlace('nowhere/town',{}),undefined);assert.equal(addPlace('brooke/../chris',{}),undefined)
    addPlace(id,{name:'Stars Hollow',at:[.1,-.55],weather:'Autumn',roads:{west:'harrison',north:'nowhere',east:7}})
    assert.deepEqual([placed(id),mainOf(id),landId(id),climate(id),climate('newport')],[id,'newport',id,'autumn','brooke'])
    // Out of Balboa, up the next street, and home again through the south gate.
    assert.deepEqual(roadsFrom(id),[{to:'newport',d:[0,1]},{to:'harrison',d:[-1,0]}])
    assert.deepEqual(allGates().map(g=>g.to),[...gates.map(g=>g.to),id])
    const {ground,spawn}=newportWorld(readPlan()),gate=allGates().at(-1),goal=mapPoint(gate.x,gate.z)
    assert.deepEqual(ground.route(spawn,goal).at(-1),goal)
    // Harrison Land has no road straight here, so you arrive where Brooke Land's road does.
    assert.deepEqual(bearing('harrison',id),bearing('harrison','newport'))
    const [x,z]=mapSpot(id),[u,v]=mapSpot('newport')
    assert.ok(z<v&&Math.hypot(x-u,z-v)<40)
    // With a beach, home is over the hills.
    addPlace(id,{coast:true});assert.deepEqual(roadsFrom(id),[{to:'newport',d:[0,-1]}])
    // Whatever is in place.json, it can be drawn.
    for(const odd of [null,7,[],{name:3,at:'x',weather:[],roads:'west',color:{}}]){
      const p=addPlace(id,odd)
      assert.deepEqual([p.name,p.at.every(Number.isFinite),roadsFrom(id).length],['Stars Hollow',true,1])
    }
    // Two of them in a built land each get a gate of their own.
    addPlace('chris/reef',{at:[.5,0]});addPlace('chris/moon',{at:[-.5,0]})
    const inner=roadsFrom('chris').slice(3)
    assert.equal(inner.find(r=>r.to==='chris/reef').d[0]>0,true);assert.equal(inner.find(r=>r.to==='chris/moon').d[0]<0,true)
  }finally{for(const id in places)delete places[id]}
  assert.equal(stopOf('brooke/snow-town').name,'Snow Town');delete places['brooke/snow-town']
  const ground=landGround(false)
  assert.ok(Math.hypot(...local(ground.project(point(0,120))))>radius-.02)
  assert.equal(ground.blocked(0,74),false)
  const end=local(ground.route(point(0,14),point(0,76)).at(-1))
  assert.ok(Math.hypot(end[0],end[1]-76)<.01)
})
