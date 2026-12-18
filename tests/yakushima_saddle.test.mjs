import test from 'node:test'
import assert from 'node:assert/strict'
import {chunk,SPAN,STRIDE,groundY} from '../yakushima-walk/world.js'
import {path,floor,limit} from '../yakushima-walk/trail.js'
test('the named pass has a planted post and roots which remain under ankle height on the path',()=>{
 const {vertices:v}=chunk(Math.floor(416/SPAN))
 let bodies=0,root=0,rooted=0
 for(let k=0;k<v.length;k+=STRIDE){
  const [x,y,z,,,,mat]=v.subarray(k,k+7),d=Math.abs(x-path(z))
  if(mat===65){
    bodies++
    assert.ok(d>limit(z)+.54&&z>413&&z<417)
  }
  if(mat===31&&z>412&&z<420&&d<limit(z)+.15){
   root++
   assert.ok(y<floor(z)+.20,{x,y,z})
   if(y<groundY(x,z)-.065)rooted++
  }
 }
 assert.ok(bodies===4&&root>32&&rooted>5,{bodies,root,rooted})
})
