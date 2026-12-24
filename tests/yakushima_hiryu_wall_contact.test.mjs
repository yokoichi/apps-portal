import test from 'node:test'
import assert from 'node:assert/strict'
import {hiryuWallPebble} from '../yakushima-walk/hiryu-wall-contact.js'
import {path} from '../yakushima-walk/trail.js'
test('only loose dry pebbles on the steep ravine wall are clipped or removed',()=>{
 const z=48,x=path(z)-5,p=[x,4,z]
 const slope=(x0,z0)=>3.8+(x0-x)*2.8
 assert.equal(hiryuWallPebble(p,.22,.15,slope,1.0),'omit')
 assert.equal(hiryuWallPebble(p,.22,.15,(x0,z0)=>3.8+(x0-x)*.91,1.0),'seat')
 assert.equal(hiryuWallPebble(p,.22,.15,()=>3.8,1.0),'keep')
 assert.equal(hiryuWallPebble([x,1.2,z],.22,.15,slope,1.0),'keep')
 assert.equal(hiryuWallPebble([x,4,150],.22,.15,slope,1.0),'keep')
})

test('actual wall garnish is local, with all wet geometry and other detailed tiles untouched',async()=>{
 const {closeDetail}=await import('../yakushima-walk/world.js')
 const {createHash}=await import('node:crypto')
 const sha=v=>{
   const h=createHash('sha256')
   for(let j=0;j<v.length;j+=10){
     const a=v.slice(j,j+10)
     // Later steep pebble seating may change Y and normals only.
     h.update(Buffer.from(a[6]===20?new Float32Array([a[0],a[2],a[6],a[7],a[8],a[9]]).buffer:a.buffer))
   }
   return h.digest('hex')
 }
 const actual=closeDetail(4)
 assert.equal(actual.vertices.length/10,4020)
 assert.equal(actual.indices.length/3,5556)
 // The detail tile contains only ground micro-dressing; the waterfall
 // surface and optical flow geometry remain in the untouched main chunk.
 assert(!actual.vertices.filter((n,i)=>i%10===6).some(n=>n===4||n===24||n===27))
 assert.equal(sha(closeDetail(3).vertices),'2fbf1a090c2976faca4979bac7a0d848fbff95d94830611cca543315e04ed14e')
 // A later, separately tested visible foliage pass replaces 240 old kind-22
 // card triangles with 2000 kind-59 petiole/lamina triangles in tile 5.
 // Retain the prior guard over every non-plant triangle (position, normal,
 // material and UV) in this tile, independent of packed vertex order.
 const next=closeDetail(5),triangles=[]
 for(let i=0;i<next.indices.length;i+=3){
  const corners=[0,1,2].map(j=>next.indices[i+j]*10)
  if(corners.some(j=>[22,59].includes(next.vertices[j+6])))continue
  const h=createHash('sha256')
  for(const j of corners){const a=next.vertices.subarray(j,j+10);h.update(Buffer.from(a.buffer,a.byteOffset,a.byteLength))}
  triangles.push(h.digest('hex'))
 }
 assert.equal(triangles.length,4392)
 assert.equal(createHash('sha256').update(triangles.sort().join('')).digest('hex'),'a4e0c3c7c7b671926bff4dc973527820013b23bf160b4ecba3ef295a9d464916')
})
