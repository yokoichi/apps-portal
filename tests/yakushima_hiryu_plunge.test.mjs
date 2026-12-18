import test from 'node:test'
import assert from 'node:assert/strict'
import {plungeProfile,hiryuPlungeGLSL} from '../yakushima-walk/hiryu-plunge-water.js'

test('plunge optics stay at the actual creek under Hiryu, not on the rail or at the main ford',()=>{
 const impact=plungeProfile(-2.83,37.38)
 assert(impact.bowl>.90&&impact.shoulder<.29)
 const lens=plungeProfile(-.89,37.65)
 assert(lens.shoulder>.40&&lens.bowl<.69)
 for(const [x,z] of [[0,8],[-3,12],[4.7,35],[-9,36],[-2,46],[0,65],[3,134],[-2,284],[0,552]])
  assert.deepEqual(plungeProfile(x,z),{bowl:0,shoulder:0})
 assert(!hiryuPlungeGLSL.includes('uniform sampler'))
})
