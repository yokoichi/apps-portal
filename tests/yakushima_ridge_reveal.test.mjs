import test from 'node:test'
import assert from 'node:assert/strict'
import {readyRidge,fallbackRidge,ridgePrep} from '../yakushima-walk/ridge-reveal.js'

test('real mountains are put in place before the last canopy breaks, without forcing a synthetic panorama',()=>{
 assert.equal(readyRidge(503),false)
 assert.equal(readyRidge(516),true)
 assert.equal(readyRidge(552),true)
 assert.equal(fallbackRidge(516),false)
 assert.equal(fallbackRidge(524),true)
 assert.equal(ridgePrep(0),false)
 assert.equal(ridgePrep(506),true)
 assert.equal(ridgePrep(540),false)
})
