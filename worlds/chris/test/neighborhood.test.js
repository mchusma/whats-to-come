import test from 'node:test'
import assert from 'node:assert/strict'
import {blockInfo,boardwalkStart,census,districtGround,mapPoint,metres,plots,proposal,readPlan} from '../web/neighborhood.js'
import {model,cutAway} from '../web/models.js'
import {nextLight,waitUntil} from '../web/day-clock.js'
import {ferryPoint} from '../web/island-guide.js'

test('timed Newport visits keep the clock moving forward and land on public paths',()=>{
  assert.equal(waitUntil(960.25,'18:50'),1130)
  assert.equal(waitUntil(1130.25,'18:50'),1130.25)
  assert.equal(waitUntil(1210.5,'16:00'),2400)
  assert.equal(waitUntil(2879.5,'00:03'),2883)
  for(const time of ['00:61','24:17','bad',null])assert.equal(waitUntil(601.5,time),601.5)
  for(const place of ['club','banana','palm','morning',undefined]){
    const plan=readPlan().fill('tower')
    const at=boardwalkStart(place)
    assert.deepEqual(districtGround(plan).project(at),at)
  }
  assert.deepEqual(boardwalkStart('nowhere'),boardwalkStart())
})

test('placing a grove beside the market opens the press and a garden floor without changing the original',()=>{
  const original=readPlan()
  const plan=proposal(original,3,'grove')
  assert.equal(census(original).residents,210)
  assert.equal(census(plan).residents,222)
  assert.equal(census(plan).served,150)
  assert.equal(blockInfo(plan,2).juice,true)
  assert.equal(blockInfo(original,2).juice,false)
  assert.deepEqual(readPlan(proposal(plan,3,null)),original)
  assert.equal(readPlan(['bad kind'])[0],original[0])
  assert.throws(()=>proposal(plan,18,'homes'))
  assert.throws(()=>proposal(plan,2,'mall'))
})

test('a changed block redirects walkers without closing the street or the grove path',()=>{
  const plan=proposal(readPlan(),3,'grove'),p=plots[3]
  const a=mapPoint(p.x,p.z-9),b=mapPoint(p.x,p.z+8)
  const before=districtGround(plan),after=districtGround(proposal(plan,3,'stage'))
  assert.ok(before.clear(a,b))
  assert.equal(after.clear(a,b),false)
  const route=after.route(a,b)
  assert.ok(route.length>1)
  assert.deepEqual(route.at(-1),b)
  let prev=a
  for(const q of route){assert.ok(after.clear(prev,q));prev=q}
})

test('the seawall leaves a narrow landing, with no paths along the water',()=>{
  const ground=districtGround(readPlan())
  for(const [x,z] of [[-22,-51.8],[44,-51.1],[100,10],[-9,-55],[10.6,-59.3]]){
    const [u,v]=metres(ground.project(mapPoint(x,z)))
    assert.ok(v<=-58.599||Math.abs(u)<=1.691)
    assert.ok(Math.abs(Math.abs(u)-10.6)>=3.149||v<=-60.769)
  }
  const launch=mapPoint(0,-53.71)
  const route=ground.route(mapPoint(-14,-58.82),launch)
  assert.deepEqual(route.at(-1),launch)
  assert.ok(route.every(q=>metres(q)[1]<=-58.599||Math.abs(metres(q)[0])<=1.691))
})

test('the ferry completes a continuous lap',()=>{
  const start=ferryPoint(0),end=ferryPoint(1)
  assert.ok(Math.hypot(start[0]-end[0],start[1]-end[1])<.001)
})
test('waiting overnight preserves the day count',()=>{
  assert.deepEqual(nextLight(960),{minutes:1110,label:'sunset'})
  assert.deepEqual(nextLight(1230),{minutes:2010,label:'morning'})
  assert.equal(nextLight(2010).minutes,2400)
})

test('a foreground cut removes a roof while preserving seats, counters, colors and the full bounds',()=>{
  const block=model(p=>{
    p('box','#123456',0,6,0,14,.8,8)
    p('box','#ffeeee',2,.5,1,1,1,1)
    p('box','#aa7777',3,.8,2,1,.35,1)
    p('cone','#00ffee',0,5,0,2,2,2)
  },1.765)
  const [boxes,roof]=block.children
  assert.equal(boxes.count,3)
  const matrices=boxes.instanceMatrix.array.slice()
  const colors=boxes.instanceColor.array.slice()
  cutAway(block,true)
  assert.equal(boxes.count,2)
  assert.ok(boxes.visible)
  assert.equal(roof.visible,false)
  assert.equal(boxes.instanceMatrix.array[13],.5)
  assert.ok(boxes.boundingSphere.radius>=7)
  cutAway(block,false)
  assert.ok(roof.visible)
  assert.equal(roof.count,1)
  assert.equal(boxes.count,3)
  assert.deepEqual(boxes.instanceMatrix.array,matrices)
  assert.deepEqual(boxes.instanceColor.array,colors)
})
