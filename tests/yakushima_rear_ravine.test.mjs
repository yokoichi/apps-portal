import test from 'node:test'
import assert from 'node:assert/strict'
import {rearRavineTile,rearRavineSite} from '../yakushima-walk/rear-ravine.js'
import {chunk,SPAN,STRIDE,groundY,wetBank} from '../yakushima-walk/world.js'
import {path} from '../yakushima-walk/trail.js'
test('far gorge crowns fill only the visible outer terrain with grounded trunks and bounded triangle counts',()=>{
 const i=3,old=chunk(i)
 let total=0
 for(const side of [-1,1]){
  const b=rearRavineTile(i,side,old.stems)
  assert(b&&b.trees.length>=6)
  assert.deepEqual(b,rearRavineTile(i,side,old.stems))
  assert(b.indices.length/3<1200&&b.shadow.indices.length===0)
  for(const t of b.trees){
   assert(rearRavineSite(t.z,t.x-path(t.z)))
   assert(!wetBank(t.x-path(t.z),t.z,1.2)&&t.y<groundY(t.x,t.z))
  }
  for(let j=0;j<b.vertices.length;j+=STRIDE){
   const p=b.vertices.subarray(j,j+3)
   assert([0,1,2].every(k=>Math.abs(p[k]-b.bounds[k])<=b.bounds[k+3]-.2))
  }
  total+=b.trees.length
 }
 assert(total>=18)
 assert.equal(rearRavineTile(12,1,[]),null)
})
