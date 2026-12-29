import test from 'node:test'
import assert from 'node:assert/strict'
import {distance} from '../web/world.js'
import {docks,water} from '../web/harbor.js'
import {westStories} from '../web/postcards.js'

test('each Duffy pickup and an island detour stay in navigable water',()=>{
  for (const [i,dock] of docks.entries()){
    assert.ok(distance(dock,water.project(dock))<.01)
    const from=docks[(i+1)%docks.length]
    let at=from
    for(const point of water.route(from,dock)){
      assert.ok(water.clear(at,point))
      at=point
    }
    assert.ok(distance(at,dock)<.01)
  }
  assert.ok(water.route(docks[0],docks[2]).length>1)
})

test('Pip sends you to the banana stand, and a banana can come along on the boat',()=>{
  const s={},went=[]
  let choices
  const actions=westStories({s,close(){},chime(){},notify(){},duffy:()=>went.push('duffy'),
    travel:(...to)=>went.push(to.join(' ')),say:(_name,_sprite,_line,options)=>{choices=options}})
  const pick=label=>choices.find(option=>option[0]===label)[1]()
  actions.pip();pick('Try a banana')
  actions.banana();pick('Take one aboard')
  assert.equal(s.frozenBanana,true)
  assert.deepEqual(went,['newport banana','duffy'])
})
