import assert from 'node:assert/strict'
import test from 'node:test'
import {Mesh,STRIDE} from '../yakushima-walk/world.js'
import {floor,path,limit} from '../yakushima-walk/trail.js'
import {addEvergreenSprig} from '../yakushima-walk/hanging-evergreen.js'
test('low evergreen sprigs have distinct curved leaves and stop short of the trail',()=>{
 const z=281,from=[path(z)+2.55,floor(z)+1.89,z],m=new Mesh(43)
 const count=addEvergreenSprig(m,from,Math.PI-.45,1.0,.83,958,{path,floor,limit})
 assert.ok(count>=9&&count<=19,{count})
 assert.ok(m.pack().indices.length/3<240)
 const {vertices:v}=m.pack(),t=new Set()
 let join=Infinity
 for(let i=0;i<v.length;i+=STRIDE){
  const [x,y,z,nx,ny,nz,k,b]=v.subarray(i,i+STRIDE)
  assert.ok(Math.abs(Math.hypot(nx,ny,nz)-1)<.003)
  if(Math.abs(x-path(z))<limit(z)+.35)assert.ok(y>floor(z)+2.55)
  if(k===58)t.add(Math.round(b*255))
  else join=Math.min(join,Math.hypot(x-from[0],y-from[1],z-from[2]))
 }
 assert.ok(t.size>=12&&join<.019)
 const low=new Mesh(42)
 assert.equal(addEvergreenSprig(low,[path(z)+.49,floor(z)+.83,z],Math.PI,1.2,.83,958,{path,floor,limit}),0)
 assert.equal(low.n,0)
})
test('close boughs replace rather than surround flat silhouette cards at the selected route shoulders',async()=>{
 const {buildRouteTile}=await import('../yakushima-walk/route-mesh.js')
 for(const [tile,expectedSide] of [[4,0],[7,1],[12,1],[14,0]]){
   const b=buildRouteTile(tile).sides[expectedSide]
   const v=b.vertices,f=b.indices,groups=new Map()
   for(let i=0;i<v.length;i+=STRIDE)if(v[i+6]===58&&v[i+9]===0){
     const z=v[i+2],j=Math.floor(z)
     groups.set(j,(groups.get(j)||0)+1)
   }
   assert.ok(Math.max(...groups.values())>=20,{tile,groups:[...groups]})
   assert.ok(f.length/3<=6600,{tile,faces:f.length/3})
 }
})
