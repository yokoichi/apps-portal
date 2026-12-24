import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {placeMidstory,unpackMidstoryDetail,sites,midstoryNear} from '../yakushima-walk/midstory.js'
import {path,limit} from '../yakushima-walk/trail.js'
import {groundY,wetBank} from '../yakushima-walk/world.js'
test('three original detailed Blender midstory trees retain actual ground rooting and walkway/stream clearances',async()=>{
 const b=readFileSync(new URL('../yakushima-walk/flora/midstory-detail.ykz',import.meta.url)),raw=b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)
 assert.ok(b.length<630000)
 const meshes=await unpackMidstoryDetail(raw)
 assert.equal(meshes.length,3);assert(!midstoryNear(0)&&!midstoryNear(552))
 await assert.rejects(unpackMidstoryDetail(raw.slice(0,-3)))
 for(const m of meshes){
   let leaves=0
   for(let i=0;i<m.vertices.length;i+=10)if(m.vertices[i+6]===54)leaves++
   assert(leaves>3200&&leaves<9000,leaves)
   assert(m.indices.length/3<14500)
 }
 for(const site of sites){
   const {vertices:v}=placeMidstory(meshes,site,groundY)
   let rooted=0,leaves=0
   for(let i=0;i<v.length;i+=10){
      const [x,y,z,nx,ny,nz,kind]=v.subarray(i,i+7),d=x-path(z),h=y-groundY(x,z)
      assert(Math.abs(d)>limit(z)+.52,{site,x,y,z})
      assert(!wetBank(d,z,.15),{site,x,y,z})
      if(kind===42&&h<-.055)rooted++
      if(kind===89)leaves++
      assert(kind!==54)
   }
   assert(rooted>=8,{site,rooted});assert(leaves>3200,{site,leaves})
 }
})
