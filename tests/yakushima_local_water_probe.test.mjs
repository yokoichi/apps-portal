import test from 'node:test'
import assert from 'node:assert/strict'
import {waterProbeNear,waterProbeWeight,waterProbeSites} from '../yakushima-walk/local-water-probe.js'
test('the artwork uses four actual local water origins and fades back to the existing directional reflection outside those reaches',()=>{
 assert.equal(waterProbeSites.length,4)
 assert.deepEqual(waterProbeNear(0),[])
 assert(waterProbeNear(27).includes(0));assert(waterProbeNear(57).includes(1));assert(waterProbeNear(125).includes(2));assert(waterProbeNear(260).includes(3))
 assert.deepEqual(waterProbeNear(440),[])
 for(const site of waterProbeSites){
  const [x,y,z]=site.origin
  assert(waterProbeWeight(site,x,z)>.95)
  assert.equal(waterProbeWeight(site,x+site.outer*1.1,z),0)
 }
})
import {chunk,SPAN,groundY} from '../yakushima-walk/world.js'
test('each sample was captured just above a vertex of the actual water, not an unrelated panorama or camera position',()=>{
 const kinds=[4,4,24,75]
 for(const [j,site] of waterProbeSites.entries()){
  const [x,y,z]=site.origin,{vertices:v}=chunk(Math.floor(z/SPAN))
  let best=Infinity
  for(let i=0;i<v.length;i+=10){
   if(v[i+6]!==kinds[j])continue
   best=Math.min(best,Math.hypot(v[i]-x,v[i+1]-(y-.23),v[i+2]-z))
  }
  assert(best<.002,JSON.stringify({site:site.name,best}))
  assert(groundY(x,z)<y-.05)
 }
})
