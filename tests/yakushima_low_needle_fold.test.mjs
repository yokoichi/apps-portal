import test from 'node:test'
import assert from 'node:assert/strict'
import {Mesh,STRIDE} from '../yakushima-walk/world.js'
import {floor,path} from '../yakushima-walk/trail.js'
test('the low side-facing cedar needles acquire an actual varying transverse curve',()=>{
 const p=[path(367)-4,floor(367)+1.55,367],m=new Mesh(7)
 m.spray(p,7.91,1.09,1,-.005,25,1.14,.11)
 // formerly 4 longitudinal rows x 2 sides; now a curved middle ridge.
 assert.equal(m.n,12)
 const a=m.v.slice(3*STRIDE+3,3*STRIDE+6),b=m.v.slice(4*STRIDE+3,4*STRIDE+6),c=m.v.slice(5*STRIDE+3,5*STRIDE+6)
 assert(Math.hypot(...a.map((v,i)=>v-c[i]))>.1)
 assert(Math.hypot(...a.map((v,i)=>v-b[i]))>.03)
})
test('distant cedar and non-needle material remain lightweight',()=>{
 for(const [d,k] of [[13,25],[4,5]]){
  const m=new Mesh(7),p=[path(367)+d,floor(367)+1.55,367]
  m.spray(p,7.91,1.09,1,-.005,k,1.14,.11)
  assert.equal(m.n,8)
 }
})
