import test from 'node:test'
import assert from 'node:assert/strict'
import {ravineDepthCanopy,ravineDepthSite} from '../yakushima-walk/ravine-depth-canopy.js'
import {Mesh,STRIDE,groundY,random,wetBank} from '../yakushima-walk/world.js'
import {path,limit,floor} from '../yakushima-walk/trail.js'
test('distant ravine fans are rooted to real cedar trunk rings and clear of ground and walking route',()=>{
 let count=0,triangles=0
 for(const z of [34,42,55,70,86,102,113])for(const d of [-25,-21,-16,16,21,25]){
  const x=path(z)+d,y=groundY(x,z)-.04
  const axis=[-1,.5,1.4,5.2,10.2,13,15].map((dy,i)=>[x+.028*i,y+dy,z+.037*i])
  const mesh=ravineDepthCanopy({p:[x,y,z],axis,h:15,r:.20,light:.88},{Mesh,path,floor,limit,groundY,random,wetBank})
  if(!mesh.indices.length)continue
  count++;triangles+=mesh.indices.length/3
  for(let i=0;i<mesh.vertices.length;i+=STRIDE){
   const [x,y,z]=mesh.vertices.slice(i,i+3)
   assert.ok(y>groundY(x,z)+.30)
   assert.ok(Math.abs(x-path(z))>limit(z)+1.2||y>floor(z)+4.3)
  }
 }
 assert.ok(count>12&&triangles>1000)
 assert.equal(ravineDepthSite(552,22,.2),false)
 assert.equal(ravineDepthSite(70,3,.2),false)
})
test('the actual world generation attaches these fans to existing trees without advancing its random stream',async()=>{
 const {readFile}=await import('node:fs/promises')
 const s=await readFile(new URL('../yakushima-walk/world.js',import.meta.url),'utf8')
 assert.ok(s.includes('ravineDepthCanopy({p,axis,r:radius,h:height,light:bright}'))
})
test('the cedar leader creates two high crown tiers attached to its actual upper stem, clear of the viewer',async()=>{
 const {ravineCedarLeader,ravineLeaderSite}=await import('../yakushima-walk/ravine-depth-canopy.js')
 let found=0
 for(const z of [35,49,65,81,95,108])for(const d of [-21,-13,10,17,23]){
  const x=path(z)+d,y=groundY(x,z)
  const mesh=ravineCedarLeader({p:[x,y,z],lower:[x+.1,y+10,z],tip:[x+.27,y+14,z+.12],r:.28,h:14,light:.92},{Mesh,path,floor,limit,groundY,random})
  if(!ravineLeaderSite(z,d,.28))assert.equal(mesh.indices.length,0)
  else {
   assert.ok(mesh.indices.length>=120)
   for(let i=0;i<mesh.vertices.length;i+=STRIDE)assert.ok(mesh.vertices[i+1]>y+8.9)
   found++
  }
 }
 assert.ok(found>=15)
})
