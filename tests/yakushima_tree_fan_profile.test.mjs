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

test('the tree atlas is reflected among nearby sprays without reorienting their geometry or their base',()=>{
 const flags=[]
 for(let j=0;j<32;j++){
  const z=278+j*.38,from=[path(z)+4.9,floor(z)+4.7,z]
  const a=new Mesh(713),fern=new Mesh(713)
  const angle=.58+j*.21
  a.spray(from,angle,1.76,2.01,.18,6,.82);fern.spray(from,angle,1.76,2.01,.18,5,.82)
  const v=a.pack().vertices,k=fern.pack().vertices
  const flag=v[8]>v[STRIDE+8]
  flags.push(flag)
  assert.equal( k[8],0)
  assert.equal( k[STRIDE+8],1)
  assert.deepEqual(Array.from(v.slice(0,3)),Array.from(k.slice(0,3)))
  assert.deepEqual(Array.from(v.slice(STRIDE,STRIDE+3)),Array.from(k.slice(STRIDE,STRIDE+3)))
 }
 assert.ok(flags.some(Boolean)&&flags.some(v=>!v))
})
