import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {groundY,STRIDE} from '../yakushima-walk/world.js'
import {limit,path} from '../yakushima-walk/trail.js'
test('the Taikoiwa driftwood snag is local, physically seated and never blocks the lookout path',async()=>{
 const {snagSites,snagNear,decodeSnag,placeSnag}=await import('../yakushima-walk/taikoiwa-snag.js')
 const binary=fs.readFileSync(new URL('../yakushima-walk/flora/taikoiwa-snag.ykd',import.meta.url))
 assert(binary.length<98000)
 assert.equal(snagNear(0),false);assert.equal(snagNear(514),false);assert.equal(snagNear(552),true)
 const source=decodeSnag(binary.buffer.slice(binary.byteOffset,binary.byteOffset+binary.byteLength))
 assert(source.indices.length>1800&&source.indices.length/3<=4300)
 const mesh=placeSnag(source,snagSites[0],groundY)
 let lower=0,upper=0,heart=0
 for(let i=0;i<mesh.vertices.length;i+=STRIDE){
  const [x,y,z,nx,ny,nz,kind]=mesh.vertices.subarray(i,i+7)
  assert.ok(Math.abs(x-path(z))>limit(z)+2)
  assert.ok(Math.abs(Math.hypot(nx,ny,nz)-1)<1e-4)
  if(y<groundY(x,z)-.08)lower++
  if(y>groundY(x,z)+3.5)upper++
  if(kind===32)heart++
 }
 assert.ok(lower>45&&upper>100&&heart>60,JSON.stringify({lower,upper,heart}))
})
