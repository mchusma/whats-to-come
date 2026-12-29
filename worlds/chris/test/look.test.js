import test from 'node:test'
import assert from 'node:assert/strict'
import {readLook,keepLook,surprise,choices} from '../web/look.js'
import {dress,self,resident} from '../web/wardrobe.js'

test('a look survives the passport, and a bad or missing one is Robin',()=>{
  const passport={name:'',color:'#ff8a3d',bag:[],from:null,look:null}
  assert.equal(readLook(passport.look),null)
  assert.equal(readLook(undefined),null)
  assert.deepEqual([self().shape,self().extra,self().carry,self().trait],['cat',null,null,[2,1,0,0]])
  assert.equal(self().tone.getHexString(),'f0720f')
  assert.equal(self().second.getHexString(),'f2dfb8')

  const chosen={shape:'frog',color:'teal',pattern:'spots',hat:'beret',holding:'balloon'}
  keepLook(passport,chosen)
  const kept=JSON.parse(JSON.stringify(passport))
  assert.deepEqual(readLook(kept.look),chosen)
  dress(readLook(kept.look))
  assert.equal(resident(0),self())
  assert.deepEqual([self().shape,self().extra,self().carry],['frog','beret','balloon'])

  // A star has no place for a hat, but its hands are free.
  dress({...chosen,shape:'star'})
  assert.deepEqual([self().extra,self().carry],['balloon',null])
  assert.deepEqual(readLook({shape:'constructor',color:7,hat:'balloon'}),{shape:'cat',color:'orange',pattern:'belly',hat:'',holding:''})
  for(let i=0;i<40;i++){const s=surprise(chosen);assert.deepEqual(readLook(s),s);assert.notEqual(s.shape,'frog')}
  assert.ok(choices.hat.includes('')&&choices.holding.includes('balloon'))
})
