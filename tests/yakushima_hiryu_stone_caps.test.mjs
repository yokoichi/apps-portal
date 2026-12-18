import test from 'node:test'
import assert from 'node:assert/strict'
import {Mesh} from '../yakushima-walk/world.js'
import {isRoundHiryuWetStone,shapeHiryuCap} from '../yakushima-walk/hiryu-stone-caps.js'

test('rounding the visible caps leaves all wet obstacle geometry unchanged',()=>{
 const m=new Mesh(104),a=[-2.373,.907,33.262]
 m.rock(a,.598,.592,.485,26,.87,8,.16,'outcrop')
 const {vertices:v,indices:f}=m.pack()
 shapeHiryuCap(m,0,a,()=>1.211,true)
 const {vertices:w,indices:g}=m.pack()
 assert.deepEqual(f,g)
 let changed=0
 for(let i=0;i<v.length;i+=10){
  if(v[i+1]<=1.274) {
   assert.deepEqual(w.subarray(i,i+10),v.subarray(i,i+10))
  } else if(w[i+1]<v[i+1]){
   assert(w[i+1]>1.23)
   changed++
  }
 }
 assert(changed>6)
 assert(isRoundHiryuWetStone(a[0],a[2]))
 assert(!isRoundHiryuWetStone(a[0],37.88))
 assert(!isRoundHiryuWetStone(a[0]+.37,a[2]))
})
