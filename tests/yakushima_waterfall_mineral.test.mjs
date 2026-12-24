import test from 'node:test';import assert from 'node:assert/strict'
import {wetGraniteNear,wetGraniteWeight} from '../yakushima-walk/waterfall-mineral.js'
test('Original mineral micrograin is lazily enabled only for exposed fixed waterfall rock, not the startup or water surface',()=>{
 assert(!wetGraniteNear(0));assert(!wetGraniteNear(16));assert(wetGraniteNear(26));assert(wetGraniteNear(52));assert(!wetGraniteNear(118))
 assert(wetGraniteWeight(37,4,.18,.72)>.3)
 assert(wetGraniteWeight(37,4,.91,.72)<.01)
 assert.equal(wetGraniteWeight(37,27,.2,.72),0)
 assert.equal(wetGraniteWeight(128,5,.2,.6),0)
 assert.equal(wetGraniteWeight(2,5,.2,.6),0)
})
