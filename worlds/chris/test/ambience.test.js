import assert from 'node:assert/strict'
import test from 'node:test'
import {ambience,loopPoints,soundLevels} from '../web/ambience.js'

test('crowds follow the walk, dialogue quiets both layers and boats leave the boardwalk behind',()=>{
  const s={world:'newport',minutes:960}
  const shore=soundLevels(s,10,-62,'walk',false)
  const away=soundLevels(s,2,-95,'walk',false)
  const talk=soundLevels(s,10,-62,'walk',true)
  const dock=soundLevels(s,2,-45,'docks',false)
  const voyage=soundLevels(s,2,-45,'water',false)
  assert.ok(shore.harbor>away.harbor&&away.harbor===0)
  assert.ok(shore.plaza>away.plaza)
  assert.ok(talk.harbor<shore.harbor&&talk.plaza<shore.plaza)
  assert.ok(dock.plaza>voyage.plaza&&voyage.harbor>dock.harbor)
  assert.equal(soundLevels({world:'metro',minutes:960},8,0,'walk').harbor,0)
  assert.deepEqual(soundLevels(s,10,-56,'quiet'),{plaza:0,harbor:0,sky:0})
})

test('the audio seam skips decoder padding and joins to the sample before the loop start',()=>{
  const data=Float32Array.from({length:2000},(_,i)=>Math.sin(i*.011))
  const [a,b]=loopPoints({length:data.length,numberOfChannels:1,sampleRate:1000,getChannelData:()=>data})
  assert.ok(a>0&&a<b&&b<2)
  assert.equal(data[b*1000-1],data[a*1000-1])
})

test('a muted layer never starts after a pending decode and quiet scenes do not fetch clips',async()=>{
  const previous=globalThis.fetch
  const calls=[]
  let finish,started=0,stopped=0
  const decoded=new Promise(resolve=>{finish=resolve})
  const ctx={
    currentTime:0,
    decodeAudioData(){return decoded},
    createBufferSource(){
      return {start(){started++},stop(){stopped++},connect:q=>q}
    },
    createGain(){return {gain:{setTargetAtTime(){}},connect(){}}}
  }
  const tick=()=>new Promise(resolve=>setImmediate(resolve))
  const sound=ambience(ctx)
  try{
    globalThis.fetch=async url=>{
      calls.push(url)
      return {ok:true,arrayBuffer:async()=>new ArrayBuffer(0)}
    }
    sound.mix({plaza:0,harbor:0,sky:0})
    assert.deepEqual(calls,[])
    sound.mix({plaza:.1,harbor:.13})
    sound.mix({plaza:.14,harbor:0})
    await tick()
    finish({length:1,duration:1,sampleRate:1000})
    await tick()
    assert.equal(started,1)
    assert.deepEqual(calls,['art/plaza-loop.mp3','art/harbor-loop.mp3'])
    sound.mix({plaza:.09,harbor:.1})
    assert.equal(started,2)
    assert.equal(calls.length,2)
    sound.stop()
    assert.equal(stopped,2)
  }finally{globalThis.fetch=previous}
})
