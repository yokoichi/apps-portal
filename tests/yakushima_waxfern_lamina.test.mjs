import test from 'node:test'
import assert from 'node:assert/strict'
import {chunk,STRIDE} from '../yakushima-walk/world.js'
import {path,limit} from '../yakushima-walk/trail.js'
test('the actual grove leaf meshes have finite unit normals and the curved edges remain outside the corridor',()=>{
 let n=0,min=Infinity
 for(let j=10;j<=14;j++){
  const {vertices:v}=chunk(j)
  for(let k=0;k<v.length;k+=STRIDE)if(v[k+6]===49){
   const [x,y,z,nx,ny,nz]=v.subarray(k,k+6);n++
   assert(Math.abs(Math.hypot(nx,ny,nz)-1)<.001)
   min=Math.min(min,Math.abs(x-path(z))-limit(z))
  }
 }
 assert(n>13000&&n<17000,n);assert(min>.39,min)
})
