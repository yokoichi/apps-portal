import test from 'node:test'
import assert from 'node:assert/strict'
import {groundY,Mesh,STRIDE} from '../yakushima-walk/world.js'
import {path} from '../yakushima-walk/trail.js'

test('shallow cracks across the entrance ravine follow the rendered ground',()=>{
 for(const [z,d] of [[-4.601,-11],[.207,-10.71],[1.373,-9.91],[4.302,-9.81],[9.247,-10.12]]){
  const x=path(z)+d,g=groundY(x,z),mesh=new Mesh(18273)
  mesh.rock([x,g+.33,z],.91,.94,.78,1,1,5,0,'arrival-face')
  const {vertices,indices}=mesh.pack()
  assert(indices.length>50)
  for(let i=0;i<vertices.length;i+=STRIDE){
   const [x,y,z]=vertices.subarray(i,i+3)
   assert.ok(y-groundY(x,z)<.363,[x,y,z])
   if(i<5*STRIDE)assert.ok(groundY(x,z)-y>.12)
  }
 }
})
