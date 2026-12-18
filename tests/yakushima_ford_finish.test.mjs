import test from 'node:test'
import assert from 'node:assert/strict'
import {fordFinishWeight,fordFinishGLSL} from '../yakushima-walk/ford-finish.js'
import {fragment} from '../yakushima-walk/shaders.js'
test('crossing material finish is local, bounded and restricted to existing rock',()=>{
  for(const k of [0,2,4,27,38,75])assert.equal(fordFinishWeight(k,4,132),0)
  for(const z of [57,119,121,143,151,275,552])assert.equal(fordFinishWeight(1,6,z),0)
  assert(fordFinishWeight(8,6,133)>.9)
  assert(fordFinishWeight(26,21,132)>.18)
  assert.equal(fordFinishWeight(1,28,132),0)
  assert(fragment.includes(fordFinishGLSL))
})
