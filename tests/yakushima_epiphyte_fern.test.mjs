import test from 'node:test'
import assert from 'node:assert/strict'
import {decodeEpiphyteFerns,epiphyteSites,placeEpiphyte} from '../yakushima-walk/epiphyte-fern.js'
import {chunk,groundY,wetBank,random} from '../yakushima-walk/world.js'
import {path,limit} from '../yakushima-walk/trail.js'
test('original Blender micro-fern templates have real roots and leaflets, and sit on actual visible mossy triangles',()=>{
 const models=decodeEpiphyteFerns();assert.equal(models.length,2)
 for(const a of models){
  assert(a.indices.length>1200&&a.indices.length<4500)
  let r=0,leaf=0
  for(let i=0;i<a.vertices.length;i+=10){
   if(a.vertices[i+6]===51&&a.vertices[i+1]<-.003)r++
   if(a.vertices[i+6]===58){leaf++;assert(a.vertices[i+1]>=0)}
  }
  assert(r>10&&leaf>250)
 }
 const env={path,limit,groundY,wetBank,random}
 let patches=0
 for(let tile=9;tile<=15;tile++){
  const mesh=chunk(tile),sites=epiphyteSites({v:mesh.vertices,f:mesh.indices,m:mesh.indices.length},tile*24,24,env)
  assert(sites.length<=5)
  for(const site of sites){
   const q=placeEpiphyte(models[site.variant],site,env);if(!q)continue
   let root=Infinity
   for(let i=0;i<q.vertices.length;i+=10){
    const [x,y,z,nx,ny,nz,k]=q.vertices.subarray(i,i+10)
    assert(y>=groundY(x,z)+.064&&Math.abs(x-path(z))>=limit(z)+.429)
    if(k===51)root=Math.min(root,Math.hypot(x-site.p[0],y-site.p[1],z-site.p[2]))
    assert(Math.abs(Math.hypot(nx,ny,nz)-1)<.001)
   }
   assert(root<.025)
   patches++
  }
 }
 assert(patches>=12&&patches<=35,patches)
})
