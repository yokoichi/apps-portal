import test from 'node:test';import assert from 'node:assert/strict'
import {Mesh,random,groundY,wetBank} from '../yakushima-walk/world.js'
import {path,limit} from '../yakushima-walk/trail.js'
import {packWornLitter,wornLitterSites} from '../yakushima-walk/worn-litter.js'
test('Trodden old leaf pieces and cedar needles stay in actual low, dry-edge path pockets without changing walking surface',()=>{
 let total=0
 const env={path,limit,groundY,wetBank,random}
 for(const base of [240,264,288,312,336]){
  const m=new Mesh(123),result=packWornLitter(m,base,24,env)
  if(base===240||base===336)assert.equal(result.leaves+result.needles,0)
  total+=result.leaves+result.needles
  const {vertices:v,indices:f}=m.pack()
  assert(f.length/3<=1100)
  for(let i=0;i<v.length;i+=10){
   const [x,y,z,nx,ny,nz,k]=v.subarray(i,i+7),d=Math.abs(x-path(z))
   assert(z>267&&z<326)
   assert(d>.27&&d<limit(z)*.91)
   assert(!wetBank(x-path(z),z,.12))
   assert(y-groundY(x,z)<.029&&y-groundY(x,z)>-.006)
   assert(Math.abs(Math.hypot(nx,ny,nz)-1)<.0001)
   assert([56,57].includes(k))
  }
 }
 assert(total>=40&&total<250,total)
})
