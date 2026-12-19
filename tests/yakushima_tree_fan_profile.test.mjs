import test from 'node:test'
import assert from 'node:assert/strict'
import {Mesh,STRIDE} from '../yakushima-walk/world.js'
import {path,floor} from '../yakushima-walk/trail.js'
test('eye-visible tree sprays curve in two axes, distant foliage and ferns do not pay the extra cost',()=>{
 const angle=.83
 const row=(kind,z)=>{const m=new Mesh(819);m.spray([path(z)+2.7,floor(z)+5,z],angle,2.09,2.19,.33,kind,.8);return m.pack()}
 const focus=Array.from({length:17},(_,i)=>152+i).find(z=>Math.sin(((path(z)+2.7)*3.5+(floor(z)+5)*1.55+angle*5.7)*.71)>-.1)
 for(const k of [6,25,40]){
  const {vertices:v,indices}=row(k,focus)
  assert.equal(indices.length,24)
  assert.equal(v.length/STRIDE,9)
  const root=[path(focus)+2.7,floor(focus)+5,focus]
  for(const [j,a] of root.entries())assert(Math.abs(v[STRIDE+j]-a)<.000016)
  const height=i=>v[i*STRIDE+1]
  assert(Math.abs(height(4)-(height(3)+height(5))/2)>.016)
  for(let j=0;j<9;j++)assert(Math.abs(Math.hypot(...v.slice(j*STRIDE+3,j*STRIDE+6))-1)<.001)
 }
 for(const [k,z] of [[5,focus],[6,460],[25,460],[40,460]]){
   const {vertices:v,indices}=row(k,z)
   assert.equal(indices.length,12)
   assert.equal(v.length/STRIDE,6)
   assert.equal(v[4],v[2*STRIDE+4])
 }
 for(const k of [6,25,40]){
   const {indices}=row(k,288)
   assert.equal(indices.length,12,'dense moss vault does not pay the curved-card cost')
 }
})

test('the dense nearby broadleaf spray at Buke keeps volume when viewed sideways',()=>{
 const group=(kind,z,h)=>{const m=new Mesh(713);m.spray([path(z)+3.24,floor(z)+h,z],2.31,1.67,1.06,.20,kind,.79)
  return m.pack().indices.length}
 assert.equal(group(40,352.8,2.08),24)
 assert.equal(group(25,352.8,2.08),12)
 assert.equal(group(40,382.9,2.08),12)
})
