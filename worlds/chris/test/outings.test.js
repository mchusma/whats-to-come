import test from 'node:test'
import assert from 'node:assert/strict'
import {fly,gusts,kiteFlight} from '../web/kite-game.js'
import {paddleRoute} from '../web/kayaks.js'
import {kiteField,plazaCrowd} from '../web/street-life.js'
import {streetGuide,memories} from '../web/story.js'

test('all kite stars can be caught on a phone or landscape screen, once per target',()=>{
  for(const aspect of [390/844,16/9]){
    const run=kiteFlight()
    for(let i=0;i<60;i++)fly(run,1/30,aspect)
    assert.equal(run.score,0)
    for(const [i,[x,y]] of gusts.entries()){
      run.aimX=x;run.aimY=y
      for(let j=0;j<60;j++)fly(run,1/30,aspect)
      assert.equal(run.score,i+1)
    }
    run.aimX=2;run.aimY=-1
    for(let i=0;i<60;i++)fly(run,1/30,aspect)
    assert.ok(run.x<1&&run.y>0)
    assert.equal(run.score,gusts.length)
    assert.ok(run.formation>gusts.length-.01)
  }
})

test('one flyer handles the lead kite, then the spectators join the party',()=>{
  const before=plazaCrowd('ventura',true)
  const after=plazaCrowd('ventura',true,true)
  assert.equal(before.filter(p=>p.pose==='reel').length,kiteField.length)
  assert.equal(before.filter(p=>p.lead).length,1)
  assert.deepEqual(after.slice(0,before.length),before)
  assert.equal(after.length-before.length,8)
  assert.ok(after.slice(before.length).every(p=>p.pose==='wave'||p.pose==='dance'))
})

test('kayaks use both arches in La Jolla and the clear channel by the Avalon light',()=>{
  const cove=paddleRoute(true),avalon=paddleRoute(false)
  let out=false,back=false,sea=false
  for(let j=0;j<=120;j++){
    const c=cove.getPointAt(j/120),a=avalon.getPointAt(j/120)
    if(c.z>56&&c.z<68&&j<60){
      assert.ok(c.x>5&&c.x<12)
      out=true
    }else if(c.z>51&&c.z<65&&j>60){
      assert.ok(c.x>26&&c.x<33)
      back=true
    }
    if(a.z>39&&a.z<62)assert.ok(Math.abs(a.x)<2.8)
    if(a.z>69&&a.z<79)assert.ok(Math.abs(a.x)<6.2)
    if(a.z>103)sea=true
  }
  assert.ok(out&&back&&sea)
})

test('Balboa suggests what is left to do, and the other lands speak for themselves',()=>{
  const s={world:'newport',minutes:960}
  assert.equal(streetGuide(s)[1],'duffy')
  assert.equal(streetGuide(s,true)[1],'welcome')
  assert.ok(memories.cruise)
  s.cruise=true
  assert.equal(streetGuide(s),null)
  assert.equal(streetGuide({world:'harrison',minutes:960}),null)
})
