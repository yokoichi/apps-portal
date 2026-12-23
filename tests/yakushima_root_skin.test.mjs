import test from 'node:test'
import assert from 'node:assert/strict'
import {rootSkinWeight} from '../yakushima-walk/root-skin.js'
import {readFileSync} from 'node:fs'
test('wet roots retain dark edges and saturated moss, warm only the worn near crown',()=>{
 assert.ok(rootSkinWeight(282,3,.89,.1)>.80)
 assert.equal(rootSkinWeight(282,3,-.2,.1),0)
 assert.equal(rootSkinWeight(282,3,.89,1),0)
 assert.equal(rootSkinWeight(282,20,.89,.1),0)
 assert.equal(rootSkinWeight(552,3,.89,.1),0)
})
test('grain is added after the scanned bark has been applied, not overridden by it',()=>{
 const shader=readFileSync(new URL('../yakushima-walk/shaders.js',import.meta.url),'utf8')
 assert.ok(shader.includes('rootSkinWeight(p.z,dist,original.y,moss)'))
 assert.ok(shader.indexOf('rootSkinWeight(p.z,dist,original.y,moss)')>shader.indexOf('base=mix(base,tint,scan*alive)'))
})
