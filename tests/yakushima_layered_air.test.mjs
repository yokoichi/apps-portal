import assert from 'node:assert/strict'
import test from 'node:test'
import {layeredAirScale,layeredAirGLSL} from '../yakushima-walk/layered-air.js'
test('near forest preserves contrast while the humid low ravine stays moister than upper crowns',()=>{
  assert.equal(layeredAirScale(0,0,0,0,0),1)
  assert.ok(layeredAirScale(12,2,0,0,0)<.82)
  assert.ok(layeredAirScale(20,-1,.8,.8,0)>layeredAirScale(20,8,.8,.8,0))
  assert.ok(layeredAirScale(20,-1,.8,.8,0)>layeredAirScale(20,-1,.8,0,0))
  assert.equal(layeredAirScale(52,0,.8,.5,0),1)
  assert.equal(layeredAirScale(20,0,.8,.8,1),1)
})
test('air factor is continuous, bounded and cannot change the full distant fog cutoff',()=>{
  let last=1
  for(let i=0;i<600;i++){
    const v=layeredAirScale(i*.1,2,.8,.6,0)
    assert.ok(v>=.62&&v<=1.16)
    assert.ok(Math.abs(v-last)<.025)
    last=v
  }
  assert.match(layeredAirGLSL,/float layeredAirScale/)
})
