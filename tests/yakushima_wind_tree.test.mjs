import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {windTreeSites,windTreeNear,decodeWindTree,placeWindTree} from '../yakushima-walk/wind-tree.js'
import {path,limit,floor} from '../yakushima-walk/trail.js'
import {groundY} from '../yakushima-walk/world.js'

const data=()=>Uint8Array.from(readFileSync(new URL('../yakushima-walk/flora/wind-tree.ykd',import.meta.url))).buffer
test('the ridge cedar is a local optional asset under its mesh and byte budgets',()=>{
 const blob=data(),{vertices,indices}=decodeWindTree(blob)
 assert(blob.byteLength<244000)
 assert(indices.length/3>2600&&indices.length/3<10500)
 assert.equal(windTreeNear(0),false)
 assert.equal(windTreeNear(420),false)
 assert.equal(windTreeNear(511),true)
 assert.equal(windTreeNear(552),false)
 assert.throws(()=>decodeWindTree(new ArrayBuffer(14)))
 assert([...new Set(Array.from({length:vertices.length/10},(_,i)=>vertices[10*i+6]))].length>=5)
})
test('the ridge cedar has buried roots, clear tread and no disconnected low branches',()=>{
 const mesh=decodeWindTree(data()),placed=placeWindTree(mesh,windTreeSites[0],groundY)
 let soil=0,root=0
 for(let i=0;i<placed.vertices.length;i+=10){
  const [x,y,z,nx,ny,nz,kind]=placed.vertices.subarray(i,i+7)
  if(Math.abs(x-path(z))<limit(z)+.19)assert(y-floor(z)>2.38,'canopy leaves clearance above walking corridor')
  if(kind===31) {
   root++
   if(y<groundY(x,z)-.075)soil++
  }
  assert(Math.abs(Math.hypot(nx,ny,nz)-1)<.0001)
 }
 assert(soil>=55&&soil/root>.16)
})
