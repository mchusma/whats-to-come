import test from 'node:test'
import assert from 'node:assert/strict'
import {framePacing,pixelRatio} from '../web/resolution.js'

test('phone drawings preserve readable detail and high density desktops cap the last color pass',()=>{
  assert.equal(pixelRatio(390,844,3),1.5)
  assert.equal(pixelRatio(390,844,1,2),1)
  assert.equal(pixelRatio(844,390,2,2),1.125)
  assert.equal(pixelRatio(1280,720,1),1)
  const wide=pixelRatio(2560,1440,2)
  assert.ok(2560*1440*wide*wide<=2400001)
  assert.ok(pixelRatio(2560,1440,2,2)<wide)
})

test('an isolated slow frame and a paused tab leave detail unchanged',()=>{
  const sample=framePacing()
  assert.equal(sample(0),0)
  assert.equal(sample(116),0)
  assert.equal(sample(16040),0)
  for(let i=1;i<=184;i++)assert.equal(sample(16040+i*(1000/30)),0)
})

test('sustained frame pressure lowers detail gradually and waits for stable recovery',()=>{
  const sample=framePacing()
  let time=0
  function span(n,ms){
    let result
    for(let i=0;i<n;i++)result=sample(time+=ms)
    return result
  }
  sample(0)
  assert.equal(span(26,50),0)
  assert.equal(span(2,50),1)
  assert.equal(span(28,50),2)
  assert.equal(span(320,16),2)
  assert.equal(span(18,16),1)
  assert.equal(span(338,16),0)
})
