import assert from 'node:assert/strict'
import test from 'node:test'
import {cedarNeedleWhorls} from '../yakushima-walk/cedar-needles.js'
test('cedar needles grow in irregular close-set branches with a continuous stem',()=>{
  const {spine,sprays}=cedarNeedleWhorls(73819)
  assert.equal(spine.length,19)
  assert.equal(sprays.length,25)
  assert.deepEqual({spine,sprays},cedarNeedleWhorls(73819))
  assert.ok(new Set(sprays.map(a=>a.root[1].toFixed(2))).size>21)
  assert.ok(sprays.some(a=>a.twigs.length===3)&&sprays.some(a=>a.twigs.length===5))
  for(const {root,twigs,tip} of sprays){
    assert.ok(root[0]>.41&&root[0]<.59)
    assert.ok(Math.abs(tip[0]-root[0])>.072)
    for(const {root,pins,tip} of twigs){
      assert.ok(Math.hypot(root[0]-tip[0],root[1]-tip[1])>.03)
      assert.ok(pins.length>=6&&pins.length<=11)
      for(const {a,b,c,w} of pins){
        assert.ok([a,b,c].flat().every(k=>k>=.012&&k<=.988))
        assert.ok(w>.006&&w<.018)
      }
    }
  }
})
