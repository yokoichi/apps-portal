import test from 'node:test'
import assert from 'node:assert/strict'
import {lightPools, openings} from '../yakushima-walk/scene-light.js'

test('light openings anchor to world coordinates, are bounded and preserve deep shade',()=>{
  assert.ok(openings.length>=8)
  for(const o of openings){
    const [x,z,sx,sz,k]=o
    const at=lightPools(x,z)
    assert.ok(at>=k*.95&&at<=1,JSON.stringify({o,at}))
    assert.ok(lightPools(x+sx*2,z+sz*2)<at*.52)
  }
  assert.equal(lightPools(30,0),0)
  assert.ok(lightPools(15,555)<.01)
})
