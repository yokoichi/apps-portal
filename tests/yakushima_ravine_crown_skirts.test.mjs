import assert from 'node:assert/strict'
import test from 'node:test'
import {ravineCrownSkirts,ravineSkirtSite} from '../yakushima-walk/ravine-crown-skirts.js'
import {path,limit,floor} from '../yakushima-walk/trail.js'
import {Mesh,groundY,random,STRIDE} from '../yakushima-walk/world.js'
test('ravine foliage adds attached, irregular volumes between open trunk layers without covering walkway',()=>{
 const z=78.4,d=12.5,x=path(z)+d,y=groundY(x,z),p=[x,y-.08,z]
 const env={path,limit,floor,groundY,random,Mesh}
 const data={p,bend:[x+.10,y+2.5,z+.22],fork:[x+.22,y+5.1,z+.51],r:.29,h:9.4,light:.81,leafy:true,layer:1}
 assert.ok(ravineSkirtSite(z,d,1));assert.ok(!ravineSkirtSite(128,d,1));assert.ok(!ravineSkirtSite(z,2,1));assert.ok(!ravineSkirtSite(z,d,2))
 const a=ravineCrownSkirts(data,env),b=ravineCrownSkirts(data,env)
 assert.deepEqual(a,b);assert.ok(a.mesh.indices.length>0)
 assert.ok(a.mesh.indices.length/3<250)
 let wood=0,leaf=0
 const v=a.mesh.vertices
 for(let i=0;i<v.length;i+=STRIDE){
   const [x,y,z,,,,kind]=v.subarray(i,i+7)
   if(kind===14)wood++;else if(kind===25||kind===40)leaf++
   assert.ok(Math.abs(x-path(z))>limit(z)+.85||y>floor(z)+2.85)
 }
 assert.ok(wood>0&&leaf>0);assert.ok(a.shadow.indices.length>0)
 const real=new Set(Array.from({length:v.length/STRIDE},(_,k)=>Array.from(v.subarray(k*STRIDE,k*STRIDE+3)).join(',')))
 for(let i=0;i<a.shadow.vertices.length;i+=STRIDE)
   assert.ok(real.has(Array.from(a.shadow.vertices.subarray(i,i+3)).join(',')))
})
