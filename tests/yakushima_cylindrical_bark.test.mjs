import test from 'node:test'
import assert from 'node:assert/strict'
import {Mesh,groundY} from '../yakushima-walk/world.js'
import {path} from '../yakushima-walk/trail.js'
import {trunkBarkUV,periodicBarkU} from '../yakushima-walk/cylindrical-bark.js'
test('Near large bole obtains precise continuous circumference UV, with matching seam and no position changes',()=>{
 const z=188,x=path(z)-3.9,h=groundY(x,z)
 const P=[[x,h-.8,z],[x,h+.3,z],[x+.1,h+1.5,z],[x+.3,h+4,z],[x+.4,h+8,z],[x+.35,h+11,z],[x+.45,h+14,z]],R=[.88,.69,.5,.43,.30,.16,.04]
 assert(trunkBarkUV(P,R,16,true,path))
 assert(!trunkBarkUV(P,R,16,false,path))
 const m=new Mesh(321);m.tube(P,R,2,16,.8,0,.65,true)
 const {vertices:v,indices:f}=m.pack(),S=17
 assert.equal(v.length/10,P.length*S)
 assert.equal(f.length/3,(P.length-1)*16*2)
 const expected=periodicBarkU(.65,0,16,R[2]),end=periodicBarkU(.65,16,16,R[2])
 assert(Math.abs((end-expected)*1.52-Math.round((end-expected)*1.52))<1e-7)
 for(let k=0;k<P.length;k++){
  let a=k*S*10,b=(k*S+16)*10
  assert.deepEqual(v.subarray(a,a+8),v.subarray(b,b+8))
  assert.deepEqual(v[a+9],v[b+9])
  for(let j=0;j<16;j++)assert(v[a+j*10+8]<v[a+(j+1)*10+8])
 }
})
