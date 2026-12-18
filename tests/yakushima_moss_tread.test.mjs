import test from 'node:test'
import assert from 'node:assert/strict'
import {mossTreadWeight,mossTreadGLSL} from '../yakushima-walk/moss-tread.js'
import {fragment} from '../yakushima-walk/shaders.js'

test('damp forest soil stays on its real dirt glide and never repaints the main ford or final slab',()=>{
 for(const z of [0,32,57,128,156,208,226,394,409,503,552]){
  assert.equal(mossTreadWeight(0,z),0)
 }
 assert(mossTreadWeight(0,282)>.9)
 assert(mossTreadWeight(1.11,282)<.9)
 assert(mossTreadWeight(2.5,282)===0)
 assert(fragment.includes(mossTreadGLSL))
})
