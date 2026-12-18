import {test} from 'node:test'
import assert from 'node:assert/strict'
import {buildRouteTile,preloadNext,routeMeshBuffers} from '../yakushima-walk/route-mesh.js'
import {groundY} from '../yakushima-walk/world.js'
test('next section can be built off-thread with the exact same actual tile and shadow buffers',()=>{
 const a=buildRouteTile(11),b=buildRouteTile(11)
 assert.deepEqual(a.solid.vertices,b.solid.vertices)
 assert.deepEqual(a.solid.indices,b.solid.indices)
 assert.equal(a.sides.length,b.sides.length)
 const buffers=routeMeshBuffers(a)
 assert.equal(buffers.length,2+a.sides.length*4)
 const copy=structuredClone(a,{transfer:buffers})
 assert.equal(a.solid.vertices.byteLength,0)
 assert.equal(copy.solid.vertices.byteLength,b.solid.vertices.byteLength)
 for(let i=0;i<copy.sides.length;i++)assert.deepEqual(copy.sides[i].shadow.indices,b.sides[i].shadow.indices)
})
test('bounded prefetch excludes loaded and outlying tiles and anticipates backtracking',()=>{
 assert.deepEqual(preloadNext(0,18,15,new Set()),[3])
 assert.deepEqual(preloadNext(8,189,190,new Set([5])),[11])
 assert.deepEqual(preloadNext(8,189,190,new Set()),[5,11])
 assert.deepEqual(preloadNext(23,552,550,new Set()),[20])
})
