import test from 'node:test'
import assert from 'node:assert/strict'
import {paleCardWeight} from '../yakushima-walk/needle-pigment.js'
test('pale nearby needle and broadleaf cards gain chlorophyll, shaded green and far fog are untouched',()=>{
 assert(paleCardWeight(25,7,.43,.36,.34,.15)>.2)
 assert(paleCardWeight(40,7,.43,.36,.34,.15)>.1)
 assert.equal(paleCardWeight(25,7,.16,.05,.06,.2),0)
 assert.equal(paleCardWeight(25,40,.43,.36,.34,.15),0)
 assert.equal(paleCardWeight(58,7,.43,.36,.34,.15),0)
 assert.equal(paleCardWeight(25,7,.45,.10,.12,.15),0)
})
