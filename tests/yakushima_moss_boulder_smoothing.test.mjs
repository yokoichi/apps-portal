import test from 'node:test'
import assert from 'node:assert/strict'
import {nearMossBoulder,subdivideMossBoulder} from '../yakushima-walk/moss-boulder-smoothing.js'
import {Mesh,groundY} from '../yakushima-walk/world.js'
import {path} from '../yakushima-walk/trail.js'
test('selected dry mossy boulders gain rounded horizontal and vertical rings, retaining each original point, grounded underside and material',()=>{
 const z=289,x=path(z)-3.9
 assert(nearMossBoulder(z,-3.9,.8,8,.6,'ground',false))
 assert(!nearMossBoulder(z,-3.9,.8,8,.6,'ground',true))
 assert(!nearMossBoulder(131,-3.9,.8,8,.6,'ground',false))
 assert(!nearMossBoulder(z,-1.2,.8,8,.6,'ground',false))
 const m=new Mesh(31);let p0=m.n,f0=m.m
 // Avoid auto-refinement trigger in the primitive used by this isolated test.
 const px=x,zz=340,py=groundY(px,zz)-.15
 m.rock([px,py,zz],.8,.7,.66,1,.83,8,0,'attached')
 const rings=m.n-p0,levels=5,sides=8,original=m.v.slice(0,rings*10),old=m.m/3
 assert.equal(rings,(levels+1)*sides)
 const added=subdivideMossBoulder(m,p0,f0,levels,sides,.8,.7,.66,groundY)
 assert.equal(added,old*3)
 assert.deepEqual(m.v.subarray(0,original.length),original)
 for(let i=0;i<m.n*10;i+=10){
  assert.equal(m.v[i+6],1)
  assert(Math.abs(Math.hypot(...m.v.subarray(i+3,i+6))-1)<.001)
 }
})
