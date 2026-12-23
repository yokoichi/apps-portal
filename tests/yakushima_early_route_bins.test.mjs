import test from 'node:test'
import assert from 'node:assert/strict'
import {partitionSevenRoute,earlyRouteTile} from '../yakushima-walk/seven-route-bins.js'
import {chunk,packLayers,SPAN,STRIDE} from '../yakushima-walk/world.js'
import {visibleBounds} from '../yakushima-walk/mesh-bounds.js'
import {path,heading,floor} from '../yakushima-walk/trail.js'
test('early bins preserve all opaque/transparent triangles including river and bridge, excluding entrance',()=>{
 assert(!earlyRouteTile(0,SPAN)&&earlyRouteTile(1,SPAN)&&earlyRouteTile(8,SPAN)&&!earlyRouteTile(9,SPAN))
 for(const i of [1,2,3,5,6,8]){
 const a=chunk(i),b=partitionSevenRoute(a,i,SPAN,STRIDE),p=packLayers(a.vertices,a.indices)
 assert.strictEqual(a.vertices,b.vertices)
 assert.equal(b.cutOpaque,p.opaque)
 assert.deepEqual(b.indices.slice(b.cutOpaque),p.ordered.slice(p.opaque))
 const trip=x=>Array.from({length:p.opaque/3},(_,n)=>x.slice(n*3,n*3+3).join()).sort()
 assert.deepEqual(trip(b.indices),trip(p.ordered))
 }
})
test('early route cuts outside camera are strictly outside at least one actual frustum plane',()=>{
 let rejected=0,total=0
 for(const id of [1,2,3,5,6,8]){
 const B=partitionSevenRoute(chunk(id),id,SPAN,STRIDE)
 const z=(id+.5)*SPAN,eye=[path(z),floor(z)+1.56,z]
 for(const yaw of [0,1.4,-1.4,3.14]){
  const a=heading(z)+yaw,st=Math.sin(.12),ct=Math.cos(.12),sa=Math.sin(a),ca=Math.cos(a)
  const F=[sa*ct,st,ca*ct],R=[ca,0,-sa],U=[-sa*st,ct,-ca*st],lx=2.58,ly=1.43
  for(const cut of B.opaqueCuts){
   total+=cut.count
   if(visibleBounds(cut.bounds,eye,F,R,U,lx,ly))continue
   rejected+=cut.count
   const planes=[F,...[[R,lx],[U,ly]].flatMap(([q,l])=>[-1,1].map(s=>F.map((n,i)=>n+s*l*q[i])))]
   assert(planes.some(P=>{
    let max=-Infinity
    for(let j=cut.first;j<cut.first+cut.count;j++){
     const k=B.indices[j]*STRIDE,V=B.vertices
     max=Math.max(max,P[0]*(V[k]-eye[0])+P[1]*(V[k+1]-eye[1])+P[2]*(V[k+2]-eye[2]))
    }
    return max<-.09
   }))
  }
 }
 }
 assert(rejected/total>.10,{rejected,total})
})
