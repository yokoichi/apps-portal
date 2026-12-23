import test from 'node:test'
import assert from 'node:assert/strict'
import {mossFeltWeight,mossSoilBoundary} from '../yakushima-walk/moss-felt.js'
test('only the damp old-growth grove receives the new moss felt finish',()=>{
 assert.equal(mossFeltWeight(55,2),0)
 assert.equal(mossFeltWeight(295,24),0)
 assert.equal(mossFeltWeight(552,2),0)
 assert.ok(mossFeltWeight(295,2)>.99)
})
test('organic wet humus borders the colony only at its growth boundary',()=>{
 assert.equal(mossSoilBoundary(0,.6),0)
 assert.equal(mossSoilBoundary(1,.6),0)
 assert.ok(mossSoilBoundary(.31,.6)>.8)
 assert.ok(mossSoilBoundary(.31,.3)<mossSoilBoundary(.31,.7))
})
