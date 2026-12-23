import test from 'node:test'
import assert from 'node:assert/strict'
import {paleCardWeight} from '../yakushima-walk/needle-pigment.js'
import {nearCardGloss} from '../yakushima-walk/card-glare.js'
test('baked foliage sheets lose flat white glare, while actual individual laminae, distant haze and green transmitted light are unchanged',()=>{
 assert(paleCardWeight(6,6,.52,.46,.49,.13)>.38)
 assert.equal(paleCardWeight(54,6,.52,.46,.49,.13),0)
 assert.equal(paleCardWeight(6,6,.47,.11,.14,.13),0)
 assert.equal(nearCardGloss(6,30,.5,1),1)
 assert(nearCardGloss(6,5,.3,.25)<.67)
 assert.equal(nearCardGloss(54,5,.3,.25),1)
})
