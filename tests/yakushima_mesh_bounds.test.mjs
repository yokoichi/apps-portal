import test from 'node:test'
import assert from 'node:assert/strict'
import {meshBounds,visibleBounds} from '../yakushima-walk/mesh-bounds.js'
test('expanded plant bounds include each local silhouette plus full wind displacement',()=>{
 const v=new Float32Array([-2,4,3,99, 1,5,3,88, 3,9,13,71])
 const b=meshBounds(v,4,.20)
 assert.deepEqual(b,[.5,6.5,8,2.7,2.7,5.2])
 assert.equal(meshBounds([],4),null)
})
test('view-plane culling cannot remove an intersecting mesh at diagonal and pitched views',()=>{
 const eye=[0,1.56,0]
 const origin=[0,1.56,10.5,4.,3.3,2.6]
 for(const angle of [-2.3,-1.65,-1.2,-.83,-.6,0,.62,1.04,1.6,2.91])
   for(const tilt of [-.8,-.28,0,.34,.73]){
    const [sa,ca,st,ct]=[Math.sin(angle),Math.cos(angle),Math.sin(tilt),Math.cos(tilt)]
    const F=[sa*ct,st,ca*ct],R=[ca,0,-sa],U=[-sa*st,ct,-ca*st]
    for(const [lx,ly] of [[.6,1.54],[1.5,1.08],[2.1,.97]]){
      const dot=(v,w)=>v.reduce((a,x,j)=>a+x*w[j],0)
      const clear=b=>{
        const d=b.map((x,i)=>x-eye[i]),q=dot(d,F)
        return q>.01&&Math.abs(dot(d,R)*lx)<q&&Math.abs(dot(d,U)*ly)<q
      }
      const corners=[]
      for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1])
       corners.push([origin[0]+x*origin[3],origin[1]+y*origin[4],origin[2]+z*origin[5]])
      if(corners.some(clear)||clear(origin.slice(0,3)))assert.ok(visibleBounds(origin,eye,F,R,U,lx,ly))
    }
   }
 assert.equal(visibleBounds(origin,eye,[0,0,-1],[-1,0,0],[0,1,0],1,1),false)
})

test('off-trail water uses its own bounds and does not copy the opaque scene when facing away',async()=>{
  const {indexedBounds}=await import('../yakushima-walk/mesh-bounds.js')
  const v=new Float32Array([-5,0,10,-4,0,10,-4,1,14,7,0,1,9,1,1,9,1,6]),f=new Uint32Array([0,1,2,3,4,5])
  const bounds=indexedBounds(v,f,3,3,.2)
  assert(bounds[0]>7.8)
  const eye=[0,1,3],up=[0,1,0]
  assert(visibleBounds(bounds,eye,[1,0,0],[0,0,-1],up,1.4,1.2))
  assert(!visibleBounds(bounds,eye,[-1,0,0],[0,0,1],up,1.4,1.2))
  assert.notEqual(bounds,meshBounds(v,3,.2))
})
