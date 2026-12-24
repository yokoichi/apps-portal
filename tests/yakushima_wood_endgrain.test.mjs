import test from 'node:test'
import assert from 'node:assert/strict'
import {Mesh,groundY,wetBank} from '../yakushima-walk/world.js'
import {path} from '../yakushima-walk/trail.js'
import {visibleDeadEnd} from '../yakushima-walk/wood-endgrain.js'
test('dead wood end closes exactly on its preexisting ring with a recessed center',()=>{
 let z=175,x=path(z)+2.5,h=groundY(x,z)
 const pts=[[x-1,h+.18,z],[x-.4,h+.34,z],[x,h+.63,z]],r=[.22,.17,.13]
 assert(visibleDeadEnd(14,pts,r,path,groundY,wetBank))
 assert(!visibleDeadEnd(2,pts,r,path,groundY,wetBank))
 const m=new Mesh(991)
 m.tube(pts,r,14,8,.8,0,0.6)
 const {vertices:v,indices:f}=m.pack()
 const old=3*9,cap=3*9+1
 assert.equal(v.length/10,old+cap)
 assert.equal(f.length/3,2*8*2+8*5)
 for(let j=0;j<=8;j++){
   const A=(2*9+(j%8))*10,B=(old+2*9+j)*10
   assert.deepEqual(v.subarray(A,A+3),v.subarray(B,B+3))
   assert.equal(v[B+6],53)
 }
})
