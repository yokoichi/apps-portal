import test from 'node:test'
import assert from 'node:assert/strict'
import {crownReliefWeight} from '../yakushima-walk/summit-canopy-relief.js'
import {readFileSync} from 'node:fs'
test('crown relief reads strongly only on middle distance wooded terrain, not peak, river or close slab',()=>{
 const strong=crownReliefWeight(160,.40,.91)
 assert.ok(strong>.90)
 assert.equal(crownReliefWeight(10,.40,.91),0)
 assert.equal(crownReliefWeight(780,.40,.91),0)
 assert.equal(crownReliefWeight(160,.99,.91),0)
 assert.equal(crownReliefWeight(160,.40,.91,1),0)
 assert.equal(crownReliefWeight(160,.40,.01),0)
})
test('ridge shading uses crown occlusion from the existing Blender atlas rather than additional requests',()=>{
 const source=readFileSync(new URL('../yakushima-walk/shaders.js',import.meta.url),'utf8')
 assert.match(source,/crownRelief\(canopyShape,canopyDetail\*\(1\.-openAnbo\),strike\)/)
 assert.match(source,/canopyShape=crowns/)
})
