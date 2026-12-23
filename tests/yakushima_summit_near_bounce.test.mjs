import test from 'node:test'
import assert from 'node:assert/strict'
import {summitNearBounce} from '../yakushima-walk/summit-near-bounce.js'
test('canopy shadow lift tapers both distance and light while remaining below outlook',()=>{
 assert(summitNearBounce(46,.12,.22,.15)>.3)
 assert(summitNearBounce(46,.85,.22,.15)<.01)
 assert.equal(summitNearBounce(180,.12,.22,.15),0)
 assert.equal(summitNearBounce(8,.12,.22,.15),0)
 assert.equal(summitNearBounce(46,.12,1,.15),0)
})
