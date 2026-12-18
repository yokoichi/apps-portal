import test from 'node:test'
import assert from 'node:assert/strict'
import {Mesh,STRIDE,groundY} from '../yakushima-walk/world.js'
import {summitShoulder} from '../yakushima-walk/taikoiwa-slab.js'
import {END,floor,limit,path} from '../yakushima-walk/trail.js'
test('rounded summit shoulder is outside the viewpoint strip and physically connects into granite',()=>{
 const m=new Mesh(1501)
 summitShoulder(m,{floor,groundY,shelfTop:()=>69.12,END})
 const {vertices:v}=m.pack()
 let solid=0,rim=0,upperNormals=0
 for(let i=0;i<v.length;i+=STRIDE){
   const [x,y,z,nx,ny,nz,kind]=v.subarray(i,i+7)
   assert.ok(x>limit(z)+.50&&kind===10)
   assert.ok(Math.abs(Math.hypot(nx,ny,nz)-1)<1e-4)
   if(y<Math.max(groundY(x,z),69.12)-.13)solid++
   if(y>69.53)rim++
   if(y>69.53&&ny>.70)upperNormals++
 }
 assert.ok(solid>=45&&rim>55&&upperNormals>45,{solid,rim,upperNormals})
})
