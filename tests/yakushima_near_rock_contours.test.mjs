import test from 'node:test'
import assert from 'node:assert/strict'
import {Mesh,groundY,wetBank,random,STRIDE} from '../yakushima-walk/world.js'
import {path} from '../yakushima-walk/trail.js'
test('close dry granite has chamfered ring silhouettes without moving its original footing or later random placements',()=>{
 const z=27.1,d=2.54,x=path(z)+d,bed=groundY(x,z)
 assert.equal(wetBank(d,z,.30),false)
 const detail=8,levels=5,vcount=detail*(levels+1),seed=3419,m=new Mesh(seed)
 m.rock([x,bed-.18,z],.52,.60,.49,1,.89,detail,0,'ground')
 assert.equal(m.n,vcount*2)
 assert.equal(m.m,detail*levels*2*3*2)
 const rng=random(seed)
 for(let i=0;i<2+vcount*2;i++)rng()
 assert.equal(m.R(),rng())
 let buried=0
 for(let i=0;i<m.n;i++){
   const p=m.v.subarray(i*STRIDE,(i+1)*STRIDE)
   assert.ok(Math.hypot(p[0]-x,p[2]-z)<.83)
   assert.ok(Math.abs(Math.hypot(...p.subarray(3,6))-1)<.001)
   if(p[1]-groundY(p[0],p[2])<-.02)buried++
 }
 assert.ok(buried>24)
})
