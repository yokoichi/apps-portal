import test from 'node:test'
import assert from 'node:assert/strict'
import {buildRouteTile} from '../yakushima-walk/route-mesh.js'
import {farPreviewRange,farPreviewMesh} from '../yakushima-walk/ravine-far-preview.js'
test('far gorge preview uses only a prebuilt exact neighboring tile and keeps the original trail geometry, while excluding water and close detail',()=>{
 assert.equal(farPreviewRange(44,1,1),4)
 assert.equal(farPreviewRange(64,2,-1),-1)
 assert.equal(farPreviewRange(0,0,1),3)
 assert.equal(farPreviewRange(4,0,1),3)
 assert.equal(farPreviewRange(4,0,-1),null)
 assert.equal(farPreviewRange(232,9,1),null)
 const original=buildRouteTile(4),p=farPreviewMesh(original)
 assert(p.indices.length/3>15000&&p.indices.length/3<=40000)
 assert(p.indices.length<original.solid.indices.length)
 const keys=new Set()
 for(const m of [original.solid,...original.sides])
   for(let j=0;j<m.vertices.length;j+=10)keys.add(Array.from(m.vertices.subarray(j,j+10)).join(','))
 for(let j=0;j<p.vertices.length;j+=10){
   assert(keys.has(Array.from(p.vertices.subarray(j,j+10)).join(',')))
   assert(![4,7,24,27,75].includes(p.vertices[j+6]))
 }
 for(const i of p.indices)assert(i<p.vertices.length/10)
})
