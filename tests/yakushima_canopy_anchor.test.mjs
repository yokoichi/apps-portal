import test from 'node:test'
import assert from 'node:assert/strict'
import {visibleCanopyTargets} from '../yakushima-walk/visible-canopy-targets.js'
import {anchorCanopyBranch,visibleCanopyTarget} from '../yakushima-walk/visible-canopy.js'
import {Mesh,groundY} from '../yakushima-walk/world.js'
import {path,floor,limit} from '../yakushima-walk/trail.js'
test('each formerly floating large cedar card has an actual measured woody surface and a safe connecting branch',()=>{
 let n=0
 for(const r of visibleCanopyTargets){
  const [z,d,h,a,L,k,tier,anchor]=r
  const p=[path(z)+d,floor(z)+h,z]
  assert.deepEqual(visibleCanopyTarget(p,a,L,k,path,floor),r)
  if(!anchor)continue
  n++;assert(k===25);assert(Math.hypot(...p.map((v,i)=>v-anchor[i]))<1.51)
  const m=new Mesh(3);assert(anchorCanopyBranch(m,p,anchor,L,.87,{path,floor,limit,groundY}))
  assert(m.m/3>24&&m.m/3<=60)
  let near=Infinity
  for(let j=0;j<m.n*10;j+=10){
   const v=m.v.subarray(j,j+3);near=Math.min(near,Math.hypot(...v.map((q,i)=>q-anchor[i])))
   assert(v[1]>groundY(v[0],v[2])+.04)
   assert(v[1]>floor(v[2])+2.65||Math.abs(v[0]-path(v[2]))>limit(v[2])+.40)
  }
  assert(near<.072)
 }
 assert.equal(n,14)
})
