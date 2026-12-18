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
 assert.equal(copies.length,4)
 assert(ab.byteLength<240000)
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

test('the fern nurse log has a real hollow instead of a cap painted black',async()=>{
 const bytes=await readFile(file)
 const geom=decodeDeadwood(Uint8Array.from(bytes).buffer)[1]
 let shell=0,shoots=0,lo=Infinity,hi=-Infinity,fill=0
 for(let i=0;i<geom.vertices.length;i+=10){
   const [x,y,z,,,,kind]=geom.vertices.subarray(i,i+7)
   if(kind===55){shell++;lo=Math.min(lo,z);hi=Math.max(hi,z)}
   if(kind===54)shoots++
   if((kind===42||kind===53)&&z< -1.2&&Math.hypot(x-.16,y-.47)<.17)fill++
 }
 assert.ok(shell>400&&shoots>80&&lo< -1.2&&hi> -.28)
 assert.ok(fill<6,'opening stays clear of a solid front cap')
})

test('the snapped stump exposes endgrain normals facing the open air, not chalky backfaces',async()=>{
 const fs=await import('node:fs')
 const b=fs.readFileSync(new URL('../yakushima-walk/hero/deadwood.ykd',import.meta.url))
 const {decodeDeadwood}=await import('../yakushima-walk/deadwood.js')
 const [model]=decodeDeadwood(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength))
 let votes=0,vertical=0
 for(let i=0;i<model.vertices.length;i+=10){
  const [,y,,,ny,,k]=model.vertices.subarray(i,i+7)
  if(k===53&&y>.82){vertical+=ny;votes++}
 }
 assert.ok(votes>44&&vertical/votes>.21,JSON.stringify({votes,vertical}))
})


test('windthrow shows distinct above-ground roots and leaflets along its own safe shoulder',async()=>{
 const bytes=await readFile(file),geometry=decodeDeadwood(Uint8Array.from(bytes).buffer)
 const site=deadwoodSites.find(s=>s.kind===3)
 assert(site&&site.z>486&&site.z<529)
 const {vertices}=bedDeadwood(geometry,site,groundY)
 let rooted=0,rootWood=0,earthen=0,live=0,lift=0
 for(let i=0;i<vertices.length;i+=10){
   const [x,y,z,,,,kind]=vertices.subarray(i,i+7),h=y-groundY(x,z)
   if(kind===42){
     if(h<-.12)rooted++
     if(h>.27)rootWood++
   }
   if(kind===77)earthen++
   if(kind===54)live++
   lift=Math.max(lift,h)
 }
 assert(rooted>60&&rootWood>350)
 assert(earthen>150&&live>150)
 assert(lift>1.70&&lift<2.05, String(lift))
})
