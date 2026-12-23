import assert from 'node:assert/strict'
import test from 'node:test'
import {pathLeafDrift} from '../yakushima-walk/path-leaf-drift.js'
import {groundY,wetBank,STRIDE} from '../yakushima-walk/world.js'
import {path,limit} from '../yakushima-walk/trail.js'
test('damp fallen leaves lie against dry trail edge, not in crossing, bridge or final climb',()=>{
 for(const i of [0,6,12,13,15,21,23,40,43,54])assert.equal(pathLeafDrift(i,false).indices.length,0)
 for(const i of [17,18,25,28,29,30,35,37,38]){
  const full=pathLeafDrift(i,false),lite=pathLeafDrift(i,true)
  assert.deepEqual(full,pathLeafDrift(i,false));assert.ok(full.indices.length>lite.indices.length)
  assert.ok(full.indices.length/3<1800)
  for(let j=0;j<full.vertices.length;j+=STRIDE){
   const [x,y,z,nx,ny,nz,kind]=full.vertices.slice(j,j+7),d=Math.abs(x-path(z))
   assert.ok(kind===56||kind===57)
   assert.ok(d>limit(z)*.48&&d<1.25)
   assert.ok(y-groundY(x,z)>.002&&y-groundY(x,z)<.046)
   assert.ok(ny>0);assert.ok(!wetBank(x-path(z),z,.075))
   assert.ok(z>i*10&&z<(i+1)*10)
  }
 }
})
