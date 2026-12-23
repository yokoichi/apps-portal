import test from 'node:test'
import assert from 'node:assert/strict'
import {boughSkinWeight} from '../yakushima-walk/bough-skin.js'
import {readFileSync} from 'node:fs'
test('bough fibre is restricted to the moss-grove near bough surface, not its attached moss',()=>{
 assert.equal(boughSkinWeight(260,3,0),0)
 assert.equal(boughSkinWeight(285,24,0),0)
 assert.equal(boughSkinWeight(285,3,1),0)
 assert.ok(boughSkinWeight(285,3,.1)>.8)
 const s=readFileSync(new URL('../yakushima-walk/shaders.js',import.meta.url),'utf8')
 assert.match(s,/boughSkinWeight\(p.z,dist,moss\)/)
})
