import test from 'node:test'
import assert from 'node:assert/strict'
import {LAMINAE} from '../yakushima-walk/branch-leaf-profiles.js'
import {actualCardBranches,nearCardSite} from '../yakushima-walk/near-branch-lamina.js'
import {Mesh} from '../yakushima-walk/world.js'
import {path,floor,limit} from '../yakushima-walk/trail.js'
test('actual Blender leaf profiles have rounded sides, varying curvature and narrow attachment and tip',()=>{
 assert.equal(LAMINAE.length,4)
 for(const {p,t,uv} of LAMINAE){
  assert(p.length>=18&&p.length<=24)
  assert(t.length>=20&&t.length<=28)
  assert.equal(uv.length,p.length)
  for(const tri of t)for(const i of tri)assert(i<p.length)
  assert(Math.abs(p[0][1]-p[2][1])<.04)
  assert(Math.abs(p.at(-3)[1]-p.at(-1)[1])<.04)
  assert(Math.max(...p.map(q=>q[2]))>.09)
 }
})
test('the near spray converts individual leaves to curved laminae without obscuring the walking eye-line',()=>{
 const z=295.53,origin=[path(z)+.23,floor(z)+3.88,z],m=new Mesh(812)
 assert(nearCardSite(origin,1.13,1.65,40,path,floor))
 const n=actualCardBranches(m,origin,1.13,1.65,1.33,.51,.83,0,{path,floor,limit})
 let leaves=0
 for(let j=0;j<m.n*10;j+=10){
  const [x,y,z,,,,kind]=m.v.subarray(j,j+7)
  if(kind===54){leaves++;assert(Math.abs(x-path(z))>limit(z)+.42||y>floor(z)+2.48)}
 }
 assert(n>=50&&leaves>=n*18,JSON.stringify({n,leaves}))
})
