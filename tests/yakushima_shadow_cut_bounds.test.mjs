import test from 'node:test'
import assert from 'node:assert/strict'
import {shadowCutVisible,shadowAxes} from '../yakushima-walk/shadow-cut-bounds.js'
import {partitionSevenRoute} from '../yakushima-walk/seven-route-bins.js'
import {chunk,SPAN,STRIDE} from '../yakushima-walk/world.js'
import {path,floor} from '../yakushima-walk/trail.js'
test('reject only packets entirely outside the actual orthographic shadow map',()=>{
 let missed=0,retained=0,removed=0,total=0
 for(const id of [10,15,18,21]){
  const B=partitionSevenRoute(chunk(id),id,SPAN,STRIDE),z=(id+.5)*SPAN
  for(const offset of [-42,-30,0,30,42]){
   const a=[path(z+offset),floor(z+offset)+3,z+offset]
   for(const cut of B.opaqueCuts){
    total+=cut.count
    if(shadowCutVisible(cut.bounds,a)){retained++;continue}
    missed++;removed+=cut.count
    const outside=shadowAxes.some(({axis,extent})=>{
     let lo=Infinity,hi=-Infinity
     for(let k=cut.first;k<cut.first+cut.count;k++){
      const q=B.indices[k]*STRIDE,v=B.vertices
      const x=axis[0]*(v[q]-a[0])+axis[1]*(v[q+1]-a[1])+axis[2]*(v[q+2]-a[2])
      lo=Math.min(lo,x);hi=Math.max(hi,x)
     }
     return lo>extent+.15||hi< -extent-.15
    })
    assert(outside)
   }
  }
 }
 assert(missed>25&&retained>35&&removed/total>.08,{missed,retained,removed,total})
 assert(shadowCutVisible([0,0,0,50,50,50],[0,0,0]))
})
