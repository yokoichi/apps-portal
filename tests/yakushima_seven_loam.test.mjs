import test from 'node:test'
import assert from 'node:assert/strict'
import {sevenLoamAmount} from '../yakushima-walk/seven-loam.js'
test('cedar duff is a local dry-bank and tread material, never a route-wide paint',()=>{
 for(const z of [224.9,265.01,275,315])assert.equal(sevenLoamAmount(0,z,8),0)
 for(const d of [-8,-6.7,2.9,10])assert.equal(sevenLoamAmount(d,244,8),0)
 assert(sevenLoamAmount(-3.1,244,3)>.55)
 assert(sevenLoamAmount(.11,238,3)>.35)
 assert.equal(sevenLoamAmount(-3.1,244,24),0)
})
