import test from 'node:test'
import assert from 'node:assert/strict'
import {needleProfile,cedarNeedleWhorls} from '../yakushima-walk/cedar-needles.js'
import {readFileSync} from 'node:fs'
test('needle coverage opens the lamina without changing any existing twig or needle anchor',()=>{
 const w=.015
 assert.deepEqual(needleProfile(w,0),{outer:w,inner:0})
 const dense=needleProfile(w,.8)
 assert.ok(dense.outer>w*1.29&&dense.inner>w*.30)
 assert.ok(dense.outer<w*1.40)
 assert.deepEqual(cedarNeedleWhorls(73819),cedarNeedleWhorls(73819))
 const renderer=readFileSync(new URL('../yakushima-walk/renderer.js',import.meta.url),'utf8')
 assert.match(renderer,/paintCedarNeedles\(ctx,73819,\.79\)/)
 assert.match(renderer,/paintTreeSpray\(ctx,48317,\.68\)/)
})
