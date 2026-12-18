import test from 'node:test'
import assert from 'node:assert/strict'
import {groundY,wetBank,STRIDE,SPAN} from '../yakushima-walk/world.js'
import {path} from '../yakushima-walk/trail.js'
import {satsukiCliff} from '../yakushima-walk/satsuki-cliff.js'
test('broken banks are solid highland features beside the water, not suspended planes',()=>{
 let verts=0,roots=0,high=0,side=new Set()
 for(let i=0;i<=4;i++){
   const {vertices:v,indices:f}=satsukiCliff(i,SPAN)
   if(i===1)assert.equal(v.length,0)
   assert(f.length<41000)
   for(let j=0;j<v.length;j+=STRIDE){
     const [x,y,z,nx,ny,nz,kind]=v.subarray(j,j+7),d=x-path(z)
     assert(Math.abs(d)>6.7)
     assert((z>49&&z<110||z>0&&z<24)&&kinds.has(kind))
     if(kind===73||kind===43){
       assert(!wetBank(d,z,.38))
       if(y<groundY(x,z)-.12)roots++
       if(y>groundY(x,z)+.58){high++;side.add(Math.sign(d))}
     }
     verts++
   }
 }
 assert(verts>7200,{verts});assert(roots>400,{roots});assert(high>1100,{high});assert.equal(side.size,2)
})
const kinds=new Set([5,6,28,73])
