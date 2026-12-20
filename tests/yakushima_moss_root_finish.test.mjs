import test from 'node:test'
import assert from 'node:assert/strict'
import {rootFinishWeight,rootFinishGLSL} from '../yakushima-walk/moss-root-finish.js'
test('root finish fades outside the moss neighborhood and beyond useful detail',()=>{
 assert(rootFinishWeight(292,3)>.98)
 assert(rootFinishWeight(274,13)<rootFinishWeight(274,6))
 assert.equal(rootFinishWeight(141,4),0)
 assert.equal(rootFinishWeight(292,23),0)
 assert.match(rootFinishGLSL,/rootFinishWeight/)
})
