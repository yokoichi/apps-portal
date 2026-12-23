import test from 'node:test'
import assert from 'node:assert/strict'
import {waterThreadFoam} from '../yakushima-walk/cascade-lace.js'
import {readFileSync} from 'node:fs'
test('the waterfall film alternates visible clear seams and brighter aerated strands without covering the banks',()=>{
 assert.equal(waterThreadFoam(.65,0,.1),.65)
 assert.ok(waterThreadFoam(.65,1,.12)<.54)
 assert.ok(waterThreadFoam(.65,1,.95)>.74)
 for(let i=0;i<10;i++)assert.ok(waterThreadFoam(.88,.9,i/9)<=.90)
 const source=readFileSync(new URL('../yakushima-walk/optics.js',import.meta.url),'utf8')
 assert.match(source,/waterThreadFoam\(foam,split,ribbons\)/)
})
