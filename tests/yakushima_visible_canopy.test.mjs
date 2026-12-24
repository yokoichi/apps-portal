import test from 'node:test'
import assert from 'node:assert/strict'
import {visibleCanopyTargets} from '../yakushima-walk/visible-canopy-targets.js'
import {visibleCanopySite,visibleCanopyTier,actualCedarCard} from '../yakushima-walk/visible-canopy.js'
import {Mesh,groundY} from '../yakushima-walk/world.js'
import {path,floor,limit} from '../yakushima-walk/trail.js'
test('visible canopy intervention targets exact measured positions, not random or offscreen trees',()=>{
 assert.equal(visibleCanopyTargets.length,125)
 for(const [z,d,h,a,L,k,tier] of visibleCanopyTargets){
  const p=[path(z)+d,floor(z)+h,z]
  assert(visibleCanopySite(p,a,L,k,path,floor));assert.equal(visibleCanopyTier(p,a,L,k,path,floor),tier)
  assert(!visibleCanopySite(p,a+.15,L,k,path,floor))
 }
})
test('a close cedar card becomes attached branchlets with hundreds of separate 3D needles and bounded cost',()=>{
 const z=278.0663,p=[path(z)+.1309,floor(z)+3.6973,z],m=new Mesh(7)
 const n=actualCedarCard(m,p,1.5049,2.3815,2.667,.771,.95,0,{path,floor,limit,groundY})
 assert(n>200,n);assert(m.m/3<2650,m.m/3)
 const compact=new Mesh(7),small=actualCedarCard(compact,p,1.5049,2.3815,2.667,.771,.95,0,{path,floor,limit,groundY},true)
 assert(small>150);assert(compact.m<m.m*.80)
 assert(m.v[0]!==undefined);assert(m.v.subarray(0,m.n*10).some((v,i)=>i%10===6&&v===25))
 for(let j=0;j<m.n*10;j+=10){
  const [x,y,z]=m.v.subarray(j,j+3)
  assert(y>floor(z)+2.66||Math.abs(x-path(z))>limit(z)+.41)
 }
})
