import test from 'node:test'
import assert from 'node:assert/strict'
import {snagShoulderWeight} from '../yakushima-walk/summit-side-granite.js'
test('granite shoulder weathering affects only the outside left snag ledge, never main standing slab or open hill',()=>{
 assert(snagShoulderWeight(-8.66,562,16)>.8)
 assert.equal(snagShoulderWeight(0,552,2),0)
 assert.equal(snagShoulderWeight(4.8,551,8),0)
 assert.equal(snagShoulderWeight(-8.66,536,10),0)
 assert.equal(snagShoulderWeight(-8.66,562,40),0)
 assert.equal(snagShoulderWeight(-28,568,22),0)
})
