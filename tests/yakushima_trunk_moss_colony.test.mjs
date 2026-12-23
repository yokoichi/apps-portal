import test from 'node:test'
import assert from 'node:assert/strict'
import {trunkMossWeight,trunkMossColony} from '../yakushima-walk/trunk-moss-colony.js'
test('moss colonies concentrate in damp lower cedar bark in the shaded groves and do not paint the whole trunk',()=>{
 assert(trunkMossWeight(2,245,.7,4)>.8)
 assert.equal(trunkMossWeight(2,245,7,4),0)
 assert.equal(trunkMossWeight(2,245,.7,30),0)
 assert.equal(trunkMossWeight(2,135,.7,4),0)
 assert.equal(trunkMossWeight(31,245,.7,4),0)
 assert(trunkMossColony(.82,.72,.65,.5)>.7)
 assert(trunkMossColony(.19,.21,.17,.5)<.1)
})
