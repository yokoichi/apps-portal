import test from 'node:test'
import assert from 'node:assert/strict'
import {ravineAirDepth} from '../yakushima-walk/ravine-air-depth.js'
test('mid-distance fog lifts slightly along the entrance ravine, never changing near surfaces, final far fade or summit',()=>{
 assert.equal(ravineAirDepth(38,0,1,0),1)
 assert.equal(ravineAirDepth(38,55,1,0),1)
 assert.equal(ravineAirDepth(285,28,1,0),1)
 assert.equal(ravineAirDepth(38,28,1,1),1)
 assert(ravineAirDepth(38,28,1,0)<.78)
 assert(ravineAirDepth(38,28,1,0)>.60)
})
