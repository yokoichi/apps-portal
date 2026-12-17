import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {decodeDeadwood,bedDeadwood,deadwoodSites,deadwoodNear} from '../yakushima-walk/deadwood.js'
import {path,limit} from '../yakushima-walk/trail.js'
import {groundY,wetBank} from '../yakushima-walk/world.js'
const file=new URL('../yakushima-walk/hero/deadwood.ykd',import.meta.url)
test('Blender mesh packs are validated and capped',async()=>{
 const bytes=await readFile(file)
 const ab=Uint8Array.from(bytes).buffer
 const copies=decodeDeadwood(ab)
 assert.equal(copies.length,3)
 assert(ab.byteLength<230000)
 assert.throws(()=>decodeDeadwood(ab.slice(0,-19)))
 for(const c of copies){assert(c.indices.length<15000);assert(c.indices.length%3===0)}
})
test('scoped terrain bakes retain trail clearance and connect at the base',async()=>{
 const bytes=await readFile(file)
 const geometry=decodeDeadwood(Uint8Array.from(bytes).buffer)
 assert(!deadwoodNear(0));assert(!deadwoodNear(552))
 for(const site of deadwoodSites){
  assert(deadwoodNear(site.z))
  const {vertices,indices}=bedDeadwood(geometry,site,groundY)
  let below=0,above=0
  for(let i=0;i<vertices.length;i+=10){
   const [x,y,z]=vertices.subarray(i,i+3)
   const d=Math.abs(x-path(z))
   assert(!wetBank(x-path(z),z,.14),'no added geometry over the main water')
   assert(d>limit(z)+.22,`trail obstruction at ${site.z}: ${d}`)
   if(y<groundY(x,z))below++
   if(y>groundY(x,z)+.18)above++
  }
  assert(below>10);assert(above>90);assert(indices.length>900)
 }
})
