import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Mesh,STRIDE,groundY,chunk} from '../yakushima-walk/world.js'
import {path,limit} from '../yakushima-walk/trail.js'
import {nurseShelfSites,nurseShelfSurface} from '../yakushima-walk/nurse-shelves.js'
const dot=(a,b)=>a.reduce((sum,v,i)=>sum+v*b[i],0)
test('fungus shelves grow through the same bark triangles with embedded bases',()=>{
 const m=new Mesh(920),points=Array.from({length:6},(_,i)=>[-3,.7+.06*Math.sin(i),286+i])
 m.tube(points,[.68,.72,.62,.55,.49,.29],14,16,.92,0,2.4)
 const q=nurseShelfSites(m.v,0,STRIDE,17,()=>-.1)
 assert(q.length>=6&&q.length<=9,q.length)
 for(const site of q){
  const {vertices,triangles}=nurseShelfSurface(site)
  assert.ok(vertices.length<160&&triangles.length<267)
  let exposed=0
  for(const f of vertices){
   const relative=f.pos.map((x,i)=>x-site.anchor[i])
   if(f.t===.04)assert.ok(dot(relative,site.N)<-.017)
   if(f.t===1&&Math.abs(f.u-.5)<.2&&dot(relative,site.N)>.030)exposed++
  }
  assert.ok(exposed>=6,exposed)
 }
})
test('all cedar shelf fungi lie in the same shaded log and outside the walk',()=>{
 const {vertices:v,indices}=chunk(11)
 let n=0,draws=0
 for(let i=0;i<v.length;i+=STRIDE){
   if(v[i+6]!==84)continue
   const [x,y,z]=v.subarray(i,i+3)
   assert.ok(z>287&&z<293)
   assert.ok(x-path(z)<-limit(z)-1.2)
   assert.ok(y-groundY(x,z)>.17&&y-groundY(x,z)<.75)
   n++
 }
 for(let i=0;i<indices.length;i+=3)draws+=v[indices[i]*STRIDE+6]===84
 assert.equal(n,1404)
 assert.ok(draws<2440,draws)
})
