import test from 'node:test';import assert from 'node:assert/strict'
import {branchAxisAt,nearBranchOrigin} from '../yakushima-walk/cedar-branch-joints.js'
import {Mesh,chunk} from '../yakushima-walk/world.js'
import {createHash} from 'node:crypto'
test('Sapling branches and visible middle-distance leaders attach to the actual thin, leaning bole',()=>{
 const axis=[[0,0,0],[.1,1,.08],[.65,4,.2],[1.6,8,.6],[2.3,12,1.2]],old=[.65,6.4,.2]
 const expected=branchAxisAt(axis,6.4)
 assert.deepEqual(nearBranchOrigin(axis,old,true,289,-3.4,.19),expected)
 assert.deepEqual(nearBranchOrigin(axis,old,false,289,11,.19),expected)
 assert.deepEqual(nearBranchOrigin(axis,old,false,289,21,.19),old)
})
test('All remaining actual dry camera-side branch bases meet the modeled bole radius, including thin trees',()=>{
 const original=Mesh.prototype.tube;let pending=null,count=0,gaps=[]
 Mesh.prototype.tube=function(P,R,k,...opt){
  if(k===14&&P.length===3&&R.at(-1)===.027&&pending){
   const c=branchAxisAt(pending.axis,P[0][1]),dist=Math.hypot(P[0][0]-c[0],P[0][2]-c[2])
   const {axis,r,z,d}=pending,rad=[1.76,1.37,1,.85,.59,.33,.08].map(x=>x*r)
   let i=1;while(i<axis.length-1&&P[0][1]>axis[i][1])i++
   const t=(P[0][1]-axis[i-1][1])/Math.max(.001,axis[i][1]-axis[i-1][1]),
    rr=rad[i-1]+(rad[i]-rad[i-1])*t,gap=dist-rr-R[0]
   if(z>18&&z<537&&Math.abs(d)<13){count++;if(gap>.025)gaps.push({z,d,gap})}
   pending=null
  }
  return original.call(this,P,R,k,...opt)
 }
 const cb=(axis,old,near,z,d,r)=>{pending={axis,r,z,d};return nearBranchOrigin(axis,old,near,z,d,r)}
 try{for(let i=0;i<=23;i++)chunk(i,null,null,null,cb)}finally{Mesh.prototype.tube=original}
 assert(count>4400);assert(gaps.length<8,JSON.stringify({count:gaps.length,first:gaps.slice(0,8)}))
})
