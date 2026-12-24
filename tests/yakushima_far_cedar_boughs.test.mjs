import test from 'node:test'
import assert from 'node:assert/strict'
import {Mesh,chunk} from '../yakushima-walk/world.js'
import {branchAxisAt,nearBranchOrigin} from '../yakushima-walk/cedar-branch-joints.js'
test('each generated mid- and far-cedar crown has actual connecting wood even on the cheap layer',()=>{
 const old=Mesh.prototype.tube
 let pending=null,expected=0,attached=0,missing=0
 Mesh.prototype.tube=function(P,R,k,...a){
  if(pending&&k===14&&P.length===3){
   attached++
   const origin=branchAxisAt(pending.axis,P[0][1])
   if(Math.hypot(...P[0].map((v,i)=>v-origin[i]))>.10)missing++
   pending=null
  }
  return old.call(this,P,R,k,...a)
 }
 const branch=(axis,origin,near,z,d,r)=>{
  if(pending)missing++
  pending=null
  if(!near&&Math.abs(d)>=9&&Math.abs(d)<40){
   expected++;pending={axis}
  }
  return nearBranchOrigin(axis,origin,near,z,d,r)
 }
 try{for(let i=1;i<=22;i++)chunk(i,null,null,null,branch)}finally{Mesh.prototype.tube=old}
 if(pending)missing++
 assert(expected>800,expected)
 assert(attached>expected*.97,{attached,expected})
 assert(missing<expected*.03,{missing,expected})
})
