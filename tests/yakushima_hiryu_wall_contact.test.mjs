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
 const sha=v=>createHash('sha256').update(Buffer.from(v.buffer,v.byteOffset,v.byteLength)).digest('hex')
 const actual=closeDetail(4)
 assert.equal(actual.vertices.length/10,4020)
 assert.equal(actual.indices.length/3,5556)
 // The detail tile contains only ground micro-dressing; the waterfall
 // surface and optical flow geometry remain in the untouched main chunk.
 assert(!actual.vertices.filter((n,i)=>i%10===6).some(n=>n===4||n===24||n===27))
 assert.equal(sha(closeDetail(3).vertices),'c7b53d8393b0011bac2ee5af528be21ec329cd78ea9a30b57480d38932c6255e')
 assert.equal(sha(closeDetail(5).vertices),'611814e08a49a431087e228f1f5930a3c89ed3d38a0a27273b0bef0ee37ab60f')
})
