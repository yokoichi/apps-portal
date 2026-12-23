import test from 'node:test'
import assert from 'node:assert/strict'
import {Mesh,STRIDE} from '../yakushima-walk/world.js'
import {path,floor} from '../yakushima-walk/trail.js'
test('eye-visible distant ravine sprays vary in surface normals while retaining existing atlas triangle budget',()=>{
 const z=72,p=[path(z)-13,floor(z)+8,z],mesh=new Mesh(91)
 mesh.spray(p,.31,2.7,2.0,.08,25,.90)
 const {vertices,indices}=mesh.pack(),normals=new Set()
 assert.equal(indices.length/3,4)
 for(let i=0;i<vertices.length;i+=STRIDE){
  const n=vertices.subarray(i+3,i+6)
  normals.add([...n].map(x=>x.toFixed(4)).join(','))
  assert(Math.abs(Math.hypot(...n)-1)<.0001)
 }
 assert(normals.size>=3,normals.size)
})
