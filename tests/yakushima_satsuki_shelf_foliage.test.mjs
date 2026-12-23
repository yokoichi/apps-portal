import assert from 'node:assert/strict'
import test from 'node:test'
import {satsukiCliff} from '../yakushima-walk/satsuki-cliff.js'
import {SPAN,STRIDE,groundY,wetBank} from '../yakushima-walk/world.js'
import {path,floor} from '../yakushima-walk/trail.js'
test('shelf foliage starts on physical granite shoulders, not along the path or in the stream',()=>{
 let total=0,plantsAbove=0
 for(const tile of [2,3,4]){
   const bare=satsukiCliff(tile,SPAN),dressed=satsukiCliff(tile,SPAN,{shelfPlants:true})
   assert.deepEqual(dressed.vertices.subarray(0,bare.vertices.length),bare.vertices)
   assert.deepEqual(dressed.indices.subarray(0,bare.indices.length),bare.indices)
   assert.deepEqual(dressed,satsukiCliff(tile,SPAN,{shelfPlants:true}))
   const extra=dressed.vertices.subarray(bare.vertices.length)
   assert(extra.length>0)
   assert((dressed.indices.length-bare.indices.length)/3<=5600)
   for(let i=0;i<extra.length;i+=STRIDE){
     const [x,y,z,nx,ny,nz,kind]=extra.subarray(i,i+7),d=x-path(z)
     assert(Math.abs(d)>6.9&&z>49&&z<109.6)
     assert(!wetBank(d,z,.38))
     assert(Math.hypot(nx,ny,nz)>.97)
     assert([51,54,58].includes(kind))
     if(kind===54||kind===58){total++;if(y>floor(z)+.1)plantsAbove++}
   }
 }
 assert(total>3500)
 assert(plantsAbove>500)
})
