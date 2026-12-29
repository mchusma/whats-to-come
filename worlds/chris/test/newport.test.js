import test from 'node:test'
import assert from 'node:assert/strict'
import {xy,pathTo,distance,project} from '../web/world.js'
import {newportWorld,readPlan} from '../web/neighborhood.js'
import {citizen} from '../web/cast.js'
import {model,setDetail} from '../web/models.js'
import {harborScene} from '../web/marina.js'
import {landings,chart,bay,circuit,cruise} from '../web/bay-route.js'
import * as T from '../web/vendor/three.js'

test('the landing, stalls, neighbors, exits and circuit stay on the planks',()=>{
  const {spawn,ground,places,people,course}=newportWorld(readPlan())
  const stops=[...places.map(xy),...people.map(xy),...people.flatMap(p=>p.route),...course]
  const launch=xy(places.find(p=>p.id==='duffy'))
  for(const start of [spawn,launch]){
    for(const goal of stops){
      const route=pathTo(ground,start,goal)
      assert.ok(route.length&&distance(route.at(-1),goal)<.01)
      let a=start
      for(const b of route){
        for(let j=0;j<=10;j++){
          const at=a.map((n,i)=>n+(b[i]-n)*j/10)
          assert.ok(distance(at,project(ground,at))<.01)
        }
        a=b
      }
    }
  }
})
test('the animated cast shares geometry but each character keeps an independent pose',()=>{
  for(const id of [0,1,2,3,4,5,6,7]){
    const a=citizen(id),b=citizen(id)
    a.userData.animate(.27,.61)
    b.userData.animate(3.04,0,0,false,true)
    assert.equal(a.children.length,1)
    const [mesh]=a.children,[other]=b.children
    assert.equal(mesh.geometry,other.geometry)
    const pose=mesh.material.uniforms.pose.value
    assert.ok(pose.every(m=>m.elements.every(Number.isFinite)))
    assert.ok(!pose[1].equals(other.material.uniforms.pose.value[1]))
  }
})
test('distant scenery keeps the same instances with a lighter mesh and stable switching',()=>{
  const scene=model(p=>p('ball','#ffd3ab',10,1,5,1,1,1))
  const [item]=scene.children
  const close=item.geometry,matrices=item.instanceMatrix
  setDetail(scene,102)
  const far=item.geometry
  assert.ok(far.index.count<close.index.count)
  setDetail(scene,89)
  assert.equal(item.geometry,far)
  setDetail(scene,60)
  assert.equal(item.geometry,close)
  assert.equal(item.instanceMatrix,matrices)
})
test('the boat can change canopies, pick up the full crew and project taps onto the channel',()=>{
  // Only the pavilion wordmark uses canvas. No DOM or WebGL context needed.
  const canvas={getContext:()=>({fillText(){}})}
  const previous=globalThis.document
  try{
    globalThis.document={createElement:()=>canvas}
    const view=harborScene(new T.Scene(),new T.PerspectiveCamera(43,1.6,.26,520))
    for(let i=0;i<4;i++){
      const [x,y]=landings[i]
      view.move({x,y,t:1.79,canopy:i,heading:.2,dock:landings[i+1],aboard:i},960,600)
      assert.ok(distance(view.ground(...view.screen(x,y)),[x,y])<.01)
      // Hats and other props are separate meshes, so count whole actors.
      let people=0
      view.group.traverseVisible(actor=>{if(actor.userData.animate)people++})
      assert.equal(people,i+1)
    }
  }finally{
    if(previous===undefined)delete globalThis.document
    else globalThis.document=previous
  }
})

test('the tour circles both islands and returns to the launch, including after manual steering',()=>{
  const boat=cruise(bay,landings[0],true)
  const legs=new Set()
  let m,interrupted=false
  for(let i=0;i<1500;i++){
    m=boat.advance(.05)
    assert.ok(distance(bay.project([m.x,m.y]),[m.x,m.y])<.01)
    legs.add(m.leg)
    if(m.leg===5&&!interrupted){
      interrupted=true
      boat.advance(.1,1,0)
      assert.equal(boat.guided,false)
      boat.resume()
      assert.equal(boat.guided,true)
    }
    if(m.finished)break
  }
  assert.equal(m.finished,true)
  assert.equal(legs.size,circuit.length-1)
  assert.ok(distance(landings[0],[m.x,m.y])<8)
})
test('Grand Canal is navigable, crossing an island requires a detour, and each picnic dock is reachable',()=>{
  assert.ok(bay.clear(chart(22,26),chart(22,-36)))
  assert.ok(!bay.clear(chart(-9,25),chart(-9,-33)))
  const boat=cruise(bay,landings[0])
  for(const dock of landings.slice(1)){
    boat.sail(dock)
    let m
    for(let i=0;i<500;i++){
      m=boat.advance(.05)
      if(!m.route.length&&m.speed<29)break
    }
    assert.ok(distance([m.x,m.y],dock)<12,dock[2])
  }
})
