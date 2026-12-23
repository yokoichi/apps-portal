import test from 'node:test'
import assert from 'node:assert/strict'
import {cedarTrunkRefine,cedarTrunkSite} from '../yakushima-walk/cedar-trunk-rounding.js'
test('original trunk joints, radii, top and anchoring ring remain exact with side-visible extra contour geometry',()=>{
 const p=[[0,-1,0],[.1,.2,.2],[.12,1.5,.3],[.01,5,.4],[.2,9,.44],[.56,13,.9],[.98,14,1.1]]
 const r=[1.2,.95,.7,.6,.45,.2,.03]
 const a=cedarTrunkRefine(p,r,16,.91)
 assert(a.points.length>p.length&&a.sides===24)
 assert.deepEqual(a.points[0],p[0]);assert.deepEqual(a.points.at(-1),p.at(-1))
 for(let i=0;i<p.length;i++){
  const j=a.points.findIndex(q=>q.every((v,k)=>v===p[i][k]))
  assert(j!==-1);assert.equal(a.radii[j],r[i])
 }
 assert(a.points.every((q,i)=>i===0||q[1]>=a.points[i-1][1]))
})
test('only mature side-visible cedar tubes gain extra rings; distant/background, opening platform and summit do not',()=>{
 assert(cedarTrunkSite(244,4,.75,16,7))
 assert(!cedarTrunkSite(244,11,.75,16,7))
 assert(!cedarTrunkSite(244,4,.75,7,5))
 assert(!cedarTrunkSite(10,4,.75,16,7))
 assert(!cedarTrunkSite(552,4,.75,16,7))
 assert(!cedarTrunkSite(282,4,.75,16,7))
 assert(!cedarTrunkSite(328,4,.75,16,7))
})
