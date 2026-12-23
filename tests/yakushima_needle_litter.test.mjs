import test from 'node:test'
import assert from 'node:assert/strict'
import {path,limit} from '../yakushima-walk/trail.js'
import {DETAIL_SPAN,STRIDE,groundY,wetBank} from '../yakushima-walk/world.js'
import {pathNeedleLitter} from '../yakushima-walk/path-needle-litter.js'
test('shed cedar needles are seated on the dirt and remain cheap at both detail tiers',()=>{
 const tile=Math.floor(287/DETAIL_SPAN)
 const full=pathNeedleLitter(tile,false),lite=pathNeedleLitter(tile,true)
 assert(full.indices.length/3>200&&full.indices.length/3<=660)
 assert(lite.indices.length/3>90&&lite.indices.length<full.indices.length)
 let center=0
 for(let i=0;i<full.vertices.length;i+=STRIDE){
   const [x,y,z,nx,ny,nz,k]=full.vertices.subarray(i,i+STRIDE)
   const h=y-groundY(x,z),d=x-path(z)
   assert(h>.001&&h<.028&&Math.abs(d)<Math.min(1.28,limit(z)+.16))
   assert(!wetBank(d,z,.10))
   assert(k===56||k===57)
   if(Math.abs(d)<.46)center++
   assert(Math.abs(Math.hypot(nx,ny,nz)-1)<.002)
 }
 assert(center>45)
 assert.equal(pathNeedleLitter(Math.floor(130/DETAIL_SPAN),false).indices.length,0)
})
