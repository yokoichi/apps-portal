import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {barkDetailWeight,barkDetailNear} from '../yakushima-walk/bark-detail.js'
test('original physical bark plate texture stays lazy, bounded and confined to close wood',()=>{
 const b=readFileSync(new URL('../yakushima-walk/materials/cedar-bark-original.webp',import.meta.url))
 assert(b.length>60000&&b.length<110000,b.length)
 assert.equal(b.subarray(8,12).toString(),'WEBP')
 assert(!barkDetailNear(0));assert(barkDetailNear(245))
 assert(barkDetailWeight(245,2,.01,.1)>.8)
 assert.equal(barkDetailWeight(245,22,.01,.1),0)
})
