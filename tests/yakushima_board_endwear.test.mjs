import test from 'node:test'
import assert from 'node:assert/strict'
import {boardEndWear,boardEndWearGLSL} from '../yakushima-walk/board-endwear.js'
import {fragment} from '../yakushima-walk/shaders.js'
test('individual board grain and knots affect only nearby top surfaces of the existing cedar walkways',()=>{
 for(const z of [25,95,132,165,295,552])assert.equal(boardEndWear(z,2,1),0)
 for(const z of [7,68]){assert.equal(boardEndWear(z,2,1),1);assert.equal(boardEndWear(z,15,1),0);assert.equal(boardEndWear(z,2,.2),0)}
 assert(fragment.includes(boardEndWearGLSL))
 assert.match(fragment,/if\(kind==29&&dist<13\.\)/)
})
