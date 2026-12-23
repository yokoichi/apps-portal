import test from 'node:test'
import assert from 'node:assert/strict'
import {partitionSevenRoute,sevenTile} from '../yakushima-walk/seven-route-bins.js'
import {chunk,packLayers,SPAN,STRIDE} from '../yakushima-walk/world.js'
test('the local bins keep every original triangle without changing the transparent draw order',()=>{
 assert(!sevenTile(8,SPAN)&&sevenTile(9,SPAN)&&sevenTile(10,SPAN)&&sevenTile(11,SPAN)&&!sevenTile(12,SPAN))
 const A=chunk(10),old=packLayers(A.vertices,A.indices),B=partitionSevenRoute(A,10,SPAN,STRIDE)
 assert.strictEqual(A.vertices,B.vertices);assert.equal(B.indices.length,A.indices.length)
 assert.equal(B.cutOpaque,old.opaque)
 assert.deepEqual(B.indices.slice(B.cutOpaque),old.ordered.slice(old.opaque))
 const find=(f,end)=>{const a=[]
  for(let i=0;i<end;i+=3)a.push(f[i]+','+f[i+1]+','+f[i+2])
  return a.sort()
 }
 assert.deepEqual(find(B.indices,B.cutOpaque),find(old.ordered,old.opaque))
 let n=0
 for(const cut of B.opaqueCuts){
  assert.equal(cut.first,n);n+=cut.count
  assert.equal(cut.count%3,0)
  for(let j=cut.first;j<n;j++){
   const p=B.indices[j]*STRIDE,k=cut.bounds
   for(let a=0;a<3;a++)assert(Math.abs(B.vertices[p+a]-k[a])<=k[a+3]-.2)
  }
 }
 assert.equal(n,B.cutOpaque)
 assert(B.opaqueCuts.length<=15)
 const entrance=chunk(0)
 assert(partitionSevenRoute(entrance,0,SPAN,STRIDE)===entrance)
 assert(partitionSevenRoute(chunk(4),4,SPAN,STRIDE).opaqueCuts.length>0)
})

import {visibleBounds} from '../yakushima-walk/mesh-bounds.js'
import {heading,path,floor} from '../yakushima-walk/trail.js'
test('every rejected sector is fully outside a camera plane even across turns',()=>{
 const s=partitionSevenRoute(chunk(10),10,SPAN,STRIDE)
 let missed=0,shown=0
 for(const z of [225,238,244.5,252.2,262.85])for(const yaw of [-Math.PI,-1.57,0,1.57,Math.PI]){
  const a=heading(z)+yaw,t=yaw<0?-.61:.33,sa=Math.sin(a),ca=Math.cos(a),st=Math.sin(t),ct=Math.cos(t)
  const eye=[path(z)+.39,floor(z)+1.57,z],F=[sa*ct,st,ca*ct],R=[ca,0,-sa],U=[-sa*st,ct,-ca*st],lx=2.795,ly=1.42
  for(const cut of s.opaqueCuts){
   if(visibleBounds(cut.bounds,eye,F,R,U,lx,ly)){shown++;continue}
   missed++
   const planes=[F,...[[R,lx],[U,ly]].flatMap(([v,f])=>[-1,1].map(q=>F.map((n,i)=>n+q*f*v[i])))]
   let separated=false
   for(const P of planes){
    let max=-Infinity
    for(let k=cut.first;k<cut.first+cut.count;k++){
     const j=s.indices[k]*STRIDE,V=s.vertices
     max=Math.max(max,P[0]*(V[j]-eye[0])+P[1]*(V[j+1]-eye[1])+P[2]*(V[j+2]-eye[2]))
    }
    if(max<-.09){separated=true;break}
   }
   assert(separated)
  }
 }
 assert(missed>60&&shown>40)
})

test('the dense moss glade shares conservative bins with Seven Cedars; geometry and water order stay exact',()=>{
 const A=chunk(12),B=partitionSevenRoute(A,12,SPAN,STRIDE),old=packLayers(A.vertices,A.indices)
 assert(B.opaqueCuts?.length>=8)
 assert.strictEqual(A.vertices,B.vertices)
 assert.equal(old.opaque,B.cutOpaque)
 assert.deepEqual(old.ordered.slice(old.opaque),B.indices.slice(B.cutOpaque))
 const triangles=(x,end)=>Array.from({length:end/3},(_,i)=>x.slice(i*3,i*3+3).join()).sort()
 assert.deepEqual(triangles(old.ordered,old.opaque),triangles(B.indices,B.cutOpaque))
 for(const range of B.opaqueCuts)for(let k=range.first;k<range.first+range.count;k++){
   const a=B.indices[k]*STRIDE
   assert([0,1,2].every(c=>Math.abs(B.vertices[a+c]-range.bounds[c])<=range.bounds[c+3]-.3))
 }
})
