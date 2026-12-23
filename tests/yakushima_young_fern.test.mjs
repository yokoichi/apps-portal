import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {youngFernSites,youngFernNear,decodeYoungFern,placeYoungFern} from '../yakushima-walk/young-fern.js'
import {groundY,wetBank} from '../yakushima-walk/world.js'
import {path,limit} from '../yakushima-walk/trail.js'
test('small fern asset has solid stems and separately authored fine pinnae',()=>{
 const b=readFileSync(new URL('../yakushima-walk/flora/young-fern.ykd',import.meta.url))
 const mesh=decodeYoungFern(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength))
 assert(b.length<160000)
 assert(mesh.indices.length/3>4500&&mesh.indices.length/3<8000)
 const leaf=mesh.vertices.filter((_,j)=>j%10===6)
 assert(leaf.includes(51)&&leaf.includes(58))
 assert(!youngFernNear(0)); assert(!youngFernNear(552))
 for(const site of youngFernSites){
  assert(youngFernNear(site.z))
  const m=placeYoungFern(mesh,site,groundY)
  let roots=0
  for(let j=0;j<m.vertices.length;j+=10){
   const [x,y,z,,,,kind]=m.vertices.subarray(j,j+7)
   assert(Math.abs(x-path(z))>limit(z)+.20)
   assert(!wetBank(x-path(z),z,.12))
   if(kind===51&&y<groundY(x,z)-.06)roots++
  }
  assert(roots>30)
 }
})
