import test from 'node:test'
import assert from 'node:assert/strict'
import {Mesh,STRIDE} from '../yakushima-walk/world.js'
import {path,floor} from '../yakushima-walk/trail.js'
test('some high ravine sprays gain a volumetric blade ridge without altering most card geometry',()=>{
 let folded=0,flat=0
 for(let z=34;z<106;z+=1.1){
  const p=[path(z)-12.4,floor(z)+6.5,z],m=new Mesh(7)
  m.spray(p,.43,2.2,1.7,.08,25,.92)
  const {vertices:v,indices}=m.pack()
  if(indices.length/3===8){
   folded++
   assert.equal(v.length/STRIDE,9)
   const y=(v[3*STRIDE+1]+v[5*STRIDE+1])*.5
   assert(v[4*STRIDE+1]-y>.12)
  }else{
   flat++;assert.equal(indices.length/3,4)
  }
 }
 assert(folded>5&&flat>folded,{folded,flat})
})
