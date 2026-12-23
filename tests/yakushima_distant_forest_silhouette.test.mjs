import test from 'node:test'
import assert from 'node:assert/strict'
import {distantForestTint} from '../yakushima-walk/distant-forest-silhouette.js'
test('distant forest silhouette shading preserves the walking area, atmospheric fading and the open summit sky',()=>{
 assert.equal(distantForestTint(15,1,0),0)
 assert(distantForestTint(48,1,0)>.65)
 assert(distantForestTint(58,1,0)>.85)
 assert.equal(distantForestTint(125,1,0),0)
 assert.equal(distantForestTint(55,1,1),0)
 assert(distantForestTint(55,0,0)<distantForestTint(55,1,0))
})
