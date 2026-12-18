import test from 'node:test'
import assert from 'node:assert/strict'
import {Mesh,groundY} from '../yakushima-walk/world.js'
import {path} from '../yakushima-walk/trail.js'

test('visibly overhung forest stones are keyed to soil on multiple sides without lifting the crown',()=>{
 const x=path(282.7)+2.7,z=282.7,y=groundY(x,z),h=.9
 const rounded=new Mesh(341),sculpted=new Mesh(341)
 rounded.rock([x,y-.15,z],1.08,h,.94,1,.83,11,.0,'ground')
 sculpted.rock([x,y-.15,z],1.08,h,.94,1,.83,11,.0,'rockbank')
 const count=11
 let connected=0,before=0
 for(let i=0;i<count*4;i++){
   const p=i*10,s=sculpted.v,r=rounded.v
   const g=groundY(s[p],s[p+2])
   if(s[p+1] < g-.065) connected++
   if(r[p+1] < groundY(r[p],r[p+2])-.065)before++
 }
 for(let i=0;i<count;i++){
   const p=(7*count+i)*10
   assert.ok(sculpted.v[p+1]<=rounded.v[p+1]+.13)
 }
 assert.ok(connected>=35,'lower silhouette must meet the local irregular grade')
 assert.ok(connected>=before+3,'contact should extend beyond the old loose shape')
 assert.equal(rounded.m,sculpted.m)
})

test('the west ford wall emerges as connected ledges above the cut', async()=>{
 const {chunk}=await import('../yakushima-walk/world.js')
 const {vertices}=chunk(5)
 const columns=[[-4.8,130.25],[-6.45,129.85],[-8.63,129.36],[-10.55,129.4]]
 for(const [d,z] of columns){
   let root=0,cap=0
   for(let i=0;i<vertices.length;i+=10){
     const [x,y,zz,,,,kind]=vertices.subarray(i,i+7)
     if(kind!==36 || Math.abs(zz-z)>.80 || Math.abs(x-path(zz)-d)>1.11)continue
     const gap=y-groundY(x,zz)
     if(gap<-.25)root++
     if(gap>.20)cap++
   }
   assert.ok(root>=4&&cap>=6,JSON.stringify({d,z,root,cap}))
 }
})
