import test from 'node:test'
import assert from 'node:assert/strict'
import {partitionSevenRoute,lateRouteTile} from '../yakushima-walk/seven-route-bins.js'
import {chunk,packLayers,SPAN,STRIDE} from '../yakushima-walk/world.js'
import {visibleBounds} from '../yakushima-walk/mesh-bounds.js'
import {heading,path,floor} from '../yakushima-walk/trail.js'
test('late route bins retain every original opaque triangle and every water index',()=>{
 assert(!lateRouteTile(13,SPAN)&&lateRouteTile(14,SPAN)&&lateRouteTile(22,SPAN)&&!lateRouteTile(23,SPAN))
 for(const id of [14,17,20,22]){
  const A=chunk(id),B=partitionSevenRoute(A,id,SPAN,STRIDE),old=packLayers(A.vertices,A.indices)
  assert.strictEqual(B.vertices,A.vertices)
  assert.equal(B.cutOpaque,old.opaque)
  assert.deepEqual(B.indices.slice(B.cutOpaque),old.ordered.slice(old.opaque))
  const sorted=(x,end)=>Array.from({length:end/3},(_,i)=>x.slice(i*3,i*3+3).join()).sort()
  assert.deepEqual(sorted(B.indices,B.cutOpaque),sorted(old.ordered,old.opaque))
 }
})
test('late route geometry is rejected conservatively during the steep climb and camera turns',()=>{
 let missed=0,drawn=0,rejected=0,total=0
 for(const id of [14,17,20,22]){
  const B=partitionSevenRoute(chunk(id),id,SPAN,STRIDE)
  const z=(id+.5)*SPAN,eye=[path(z),floor(z)+1.56,z]
  for(const yaw of [0,1.4,-1.4,3.14]){
   const a=heading(z)+yaw,pitch=.24,sa=Math.sin(a),ca=Math.cos(a),st=Math.sin(pitch),ct=Math.cos(pitch)
   const F=[sa*ct,st,ca*ct],R=[ca,0,-sa],U=[-sa*st,ct,-ca*st],lx=2.79,ly=1.42
   for(const cut of B.opaqueCuts){
    total+=cut.count
    if(visibleBounds(cut.bounds,eye,F,R,U,lx,ly)){drawn++;continue}
    missed++;rejected+=cut.count
    const planes=[F,...[[R,lx],[U,ly]].flatMap(([q,l])=>[-1,1].map(s=>F.map((n,i)=>n+s*l*q[i])))]
    const fullyOutside=planes.some(P=>{
     let max=-Infinity
     for(let j=cut.first;j<cut.first+cut.count;j++){
      const k=B.indices[j]*STRIDE,V=B.vertices
      max=Math.max(max,P[0]*(V[k]-eye[0])+P[1]*(V[k+1]-eye[1])+P[2]*(V[k+2]-eye[2]))
     }return max<-.09
    })
    assert(fullyOutside)
   }
  }
 }
 assert(missed>40&&drawn>40&&rejected/total>.16,{missed,drawn,rejected,total})
})
