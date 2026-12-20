import test from 'node:test'
import assert from 'node:assert/strict'
import {groveLeafShade,groveLeafGLSL} from '../yakushima-walk/grove-leaf-shade.js'
import {fragment} from '../yakushima-walk/shaders.js'

test('shade-leaf optical response is local to the moss forest and only the low leaf kit',()=>{
 assert.equal(groveLeafShade(134,2,.8),0)
 assert.equal(groveLeafShade(552,2,.8),0)
 assert.equal(groveLeafShade(294,24,.8),0)
 assert.ok(groveLeafShade(294,2,.8)>groveLeafShade(294,2,.2))
 assert.ok(groveLeafShade(294,2,.8)>.78)
 assert.ok(groveLeafShade(269,2,.8)<.35)
 assert.ok(fragment.includes(groveLeafGLSL))
 assert.match(fragment,/else if\(kind==50\)[\s\S]{1,4100}groveShadeLeaf\(p\.z,dist,bladeAge\)/)
})
