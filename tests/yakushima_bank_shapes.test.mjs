import test from 'node:test'
import assert from 'node:assert/strict'
import {Mesh,groundY} from '../yakushima-walk/world.js'
import {path} from '../yakushima-walk/trail.js'

test('visibly overhung forest stones are keyed to soil on multiple sides without lifting the crown',()=>{
 const x=path(282.7)+2.7,z=282.7,y=groundY(x,z),h=.9
 const rounded=new Mesh(341),sculpted=new Mesh(341)
 rounded.rock([x,y-.15,z],1.08,h,.94,1,.83,11,.0,'attached')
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

test('boulders on the dry cliffs behind the bridge and ford have multiple buried edges',async()=>{
 const {wetBank}=await import('../yakushima-walk/world.js')
 const found=[]
 for(const [lo,hi] of [[-2.5,14],[49,103],[140,157]]){
   for(let z=lo;z<hi;z+=.51)for(let d=-19;d<19;d+=.77){
     if(Math.abs(d)<3.4||wetBank(d,z,.36))continue
     const x=path(z)+d,g=groundY(x,z),h=.67,r=.84,w=.77
     const drop=g-Math.min(groundY(x-r*.75,z),groundY(x+r*.75,z),groundY(x,z-w*.72),groundY(x,z+w*.72))
     if(drop<.23+h*.29)continue
     const m=new Mesh(6491+Math.round(z*14+d*11))
     m.rock([x,g-.15,z],r,h,w,1,.8,11,0)
     let anchors=0
     for(let j=0;j<44;j++){
       const [a,b,c]=m.v.subarray(j*10,j*10+3)
       if(b<groundY(a,c)-.092)anchors++
     }
     assert(anchors>=41,{z,d,drop,anchors})
     found.push(z)
   }
 }
 assert(found.length>150)
})
