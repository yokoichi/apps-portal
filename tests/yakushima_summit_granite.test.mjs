import test from 'node:test'
import assert from 'node:assert/strict'
import {summitStoneWeight,summitStoneGLSL} from '../yakushima-walk/summit-stone-skin.js'
test('summit rock detail is limited to close granite near the slab',()=>{
 assert.equal(summitStoneWeight(130,1),0)
 assert(summitStoneWeight(551,1)>.95)
 assert(summitStoneWeight(551,11)>summitStoneWeight(551,20))
 assert.equal(summitStoneWeight(551,28),0)
 assert.match(summitStoneGLSL,/summitStoneBed/)
})
