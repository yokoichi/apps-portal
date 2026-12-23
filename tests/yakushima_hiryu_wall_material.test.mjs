import test from 'node:test'
import assert from 'node:assert/strict'
import {hiryuRockWallWeight} from '../yakushima-walk/hiryu-wall-material.js'
test('steep exposed waterfall bank uses local stone finish, never the trail, water bed or bridge',()=>{
 assert(hiryuRockWallWeight(48,-6.2,3.6,.18)>.7)
 assert.equal(hiryuRockWallWeight(48,0,3.6,.18),0)
 assert.equal(hiryuRockWallWeight(48,-6.2,.25,.18),0)
 assert.equal(hiryuRockWallWeight(70,-6.2,3.6,.18),0)
 assert.equal(hiryuRockWallWeight(48,-6.2,3.6,.94),0)
})
