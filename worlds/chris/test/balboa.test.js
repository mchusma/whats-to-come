import test from 'node:test'
import assert from 'node:assert/strict'
import {harborGreeting} from '../web/harbor-greeting.js'
import {ashore,harborGuide,visitBalboa} from '../web/balboa-walk.js'
import {harborCrowd,rideGuests} from '../web/street-life.js'
import {bay,landings,cruise} from '../web/bay-route.js'
import {distance,xy} from '../web/world.js'
import {newportWorld,readPlan} from '../web/neighborhood.js'
import {favoriteSpot} from '../web/locals.js'

for(const id of ['balboa','peninsula']){
  test('the '+id+' walk connects all seven race stars, landmarks and the Duffy over dry ground',()=>{
    const {ground,spawn,places,course}=ashore(id)
    const targets=[spawn,...places.map(xy),...course]
    assert.equal(course.length,7)
    for(const target of targets)assert.deepEqual(ground.project(target),target)
    for(const a of targets)for(const b of targets){
      const path=ground.route(a,b)
      assert.ok(path.length)
      let last=a
      for(const step of path){
        assert.ok(ground.clear(last,step))
        assert.deepEqual(ground.project(step),step)
        last=step
      }
      assert.deepEqual(last,b)
    }
  })
}

test('a Duffy automatically stops at the right dock for all six crossings',()=>{
  for(const start of [0,1,3])for(const goal of [0,1,3]){
    if(start===goal)continue
    const boat=cruise(bay,landings[start])
    boat.sail(landings[goal])
    let arrived=false
    for(let t=0;t<550;t++){
      const {x,y,speed}=boat.advance(.075)
      assert.ok(distance(bay.project([x,y]),[x,y])<.001)
      if(speed<20&&distance(landings[goal],[x,y])<10){arrived=true;break}
    }
    assert.ok(arrived,start+' to '+goal)
  }
})

test('the taffy, clock house and canal story continues to the boat',()=>{
  const s={landing:'balboa'}
  let options
  const visit=id=>visitBalboa(id,{s,mark:key=>s[key]=true,panel:(_title,_text,choices)=>options=choices})
  assert.equal(harborGuide(s)[1],'taffy')
  visit('taffy')
  options[0][1]()
  assert.equal(s.saltwater,'orange')
  assert.equal(harborGuide(s)[1],'clockHouse')
  visit('clockHouse')
  assert.ok(options[0][0].includes('Share'))
  options[0][1]()
  assert.equal(s.saltwater,undefined)
  assert.equal(harborGuide(s)[1],'canal')
  visit('canal')
  assert.equal(harborGuide(s)[1],'duffy')
  assert.equal(ashore('bogus'),undefined)
})

test('the pavilion lesson adds dancers while preserving the rest of the harbor',()=>{
  const quiet=harborCrowd(),party=harborCrowd(true)
  const dancers=cast=>cast.filter(p=>p.pose==='dance'&&p.section==='peninsula').length
  assert.ok(dancers(party)>=dancers(quiet)+10)
  assert.equal(party.length,new Set(party.map(p=>p.id)).size)
  assert.deepEqual(party.filter(p=>p.section==='island'),quiet.filter(p=>p.section==='island'))
})

test('ride seats supply their own height for every passenger',()=>{
  for(const q of rideGuests('wheel',32))assert.equal(q.seated,false)
})

test('a walking friend suggests an actual destination in Balboa and at both Duffy landings',()=>{
  function check(world,landing){
    const [label,place]=favoriteSpot({world,landing})
    assert.ok(label.length>1)
    const area=landing?ashore(landing):newportWorld(readPlan())
    assert.ok([...area.people,...area.places].some(p=>p.id===place),world+' · '+place)
  }
  check('newport')
  check('newport','balboa')
  check('newport','peninsula')
})

test('a warm batch from the candy kitchen can be shared at the clock house',()=>{
  const s={landing:'balboa'}
  let options
  const scene={s,close(){},mark:key=>s[key]=true,panel:(_title,_body,choices)=>options=choices}
  visitBalboa('kitchen',scene)
  options[0][1]()
  options[0][1]()
  assert.equal(s.taffyPull,true)
  assert.equal(s.saltwater,'orange')
  assert.equal(harborGuide(s)[1],'clockHouse')
  visitBalboa('clockHouse',scene)
  options[0][1]()
  assert.equal(s.saltwater,undefined)
  assert.equal(s.earlyClub,true)
})

test('join the dance class on foot even when arriving by hoverboard',()=>{
  const s={landing:'peninsula',ride:true,bayWheel:true}
  let options
  visitBalboa('pavilion',{s,close(){},mark:key=>s[key]=true,panel:(_title,_body,choices)=>options=choices})
  options[0][1]()
  assert.equal(s.ride,false)
  assert.equal(s.danceClass,true)
  assert.equal(harborGuide(s)[1],'balboaPier')
})

test('a wave reaches a nearby dock and a passing launch, with staggered replies and a fixed origin',()=>{
  const call=harborGreeting(7)
  const dock={id:11,pose:'chat',role:'marina',seed:.04}
  const launch={id:12,pose:'sit',section:'boat',role:'marina',seed:.8}
  const point={x:0,y:.2,z:.8},other={x:.46,y:.21,z:.8}
  assert.ok(call.begin(7,10,-38))
  assert.equal(call.interested({pose:'blade'}),false)
  assert.equal(call.interested({pose:'chat',role:'roof'}),false)
  assert.equal(call.interested({pose:'sit',section:'ride'}),false)
  call.answer(dock,11,-53,point)
  call.answer(launch,27,-43,other)
  call.answer({...dock,id:13},10,-54,{...point,x:.01})
  call.answer({...dock,id:14},10,-27,{...point,x:-2})
  call.answer({...dock,id:15},10,-5,{...point,z:-2})
  call.answer({...dock,id:16},10,-38,other)
  call.answer({...dock,id:17},75,-15,other)
  assert.equal(call.finish(390,844),false)
  for(const id of [13,14,15,16,17])assert.equal(call.interested({id}),false)
  call.begin(7.61,15,-38)
  assert.deepEqual(call.bow,{x:10,z:-38})
  assert.ok(call.waving)
  assert.equal(call.answer(dock,11,-53,point),1)
  assert.equal(call.answer(launch,28,-43,other),0)
  assert.equal(call.finish(390,844),true)
  call.begin(8.1,19,-38)
  assert.equal(call.answer(launch,30,-43,other),1)
  call.begin(9,20,-38)
  assert.equal(call.answer(dock,11,-53,point),0)
  assert.equal(call.waving,false)
  assert.equal(call.finish(390,844),false)
  assert.equal(call.begin(10,20,-38),false)
})
