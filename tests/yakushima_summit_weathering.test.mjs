import assert from 'node:assert/strict'
import {test} from 'node:test'
import {Mesh,STRIDE,random,groundY} from '../yakushima-walk/world.js'
import {path,limit} from '../yakushima-walk/trail.js'
import {summitChips,summitRemnants} from '../yakushima-walk/summit-weathering.js'

test('summit chips seat on granite with a bounded profile and clear path',()=>{
 const m=new Mesh(7461),ground=(x,z)=>69+.07*x-.04*(z-552)
 const shelfTop=(x,z)=>ground(x,z)+.12
 const count=summitChips(m,{path,limit,groundY:ground,shelfTop,random})
 const {vertices,indices}=m.pack()
 assert(count>80&&count<131)
 for(let i=0;i<vertices.length;i+=STRIDE){
   const [x,y,z]=vertices.subarray(i,i+3)
   assert(Math.abs(x-path(z))>limit(z)+.28)
   assert(Math.abs(y-shelfTop(x,z))<.095)
 }
 assert(indices.length/3<2400)
})

test('the distant procedural summit snag has embedded branches and a buried trunk',()=>{
 const m=new Mesh(3419),before=[]
 const tube=m.tube.bind(m)
 const nearest=(x,p,q)=>{
   const t=p.map((v,i)=>q[i]-v),s=x.map((v,i)=>v-p[i])
   const f=Math.max(0,Math.min(1,t.reduce((n,v,i)=>n+v*s[i],0)/t.reduce((n,v)=>n+v*v,0)))
   return Math.hypot(...s.map((v,i)=>v-f*t[i]))
 }
 m.tube=(points,r,kind,...args)=>{
   const first=points[0]
   if(points.length===6)assert(first[1]<groundY(first[0],first[2])-.27)
   else {
     let d=Infinity
     for(const earlier of before)for(let i=1;i<earlier.length;i++)
       d=Math.min(d,nearest(first,earlier[i-1],earlier[i]))
     assert(d<.00001)
   }
   assert(points.every(([x,y,z])=>Math.abs(x-path(z))>limit(z)+2))
   before.push(points)
   tube(points,r,kind,...args)
 }
 summitRemnants(m,{path,groundY})
 // The nearer, optional Blender snag is measured independently in
 // yakushima_taikoiwa_snag.test.mjs. Keep this check for the fallback silhouette.
 assert.equal(before.filter(s=>s.length===6).length,1)
 assert.ok(before.length>=5)
 assert(m.pack().indices.length/3<1300)
})
