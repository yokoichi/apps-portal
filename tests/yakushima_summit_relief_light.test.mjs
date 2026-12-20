import test from 'node:test'
import assert from 'node:assert/strict'
import {midRidgeWeight,summitReliefGLSL} from '../yakushima-walk/summit-relief-light.js'
test('only the middle distance receives the new slate-colored air fill',()=>{
 assert(midRidgeWeight(315,.38)>.8)
 assert.equal(midRidgeWeight(43,.38),0)
 assert.equal(midRidgeWeight(1610,.38),0)
 assert(midRidgeWeight(315,.80)<midRidgeWeight(315,.31))
 assert.match(summitReliefGLSL,/ridgeAirFill/)
})
