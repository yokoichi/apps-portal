import test from 'node:test'
import assert from 'node:assert/strict'
import {cascadeSpray,cascadeImpactVapour,cascadeSprayWithVapour,SOURCES} from '../yakushima-walk/fall-spray.js'
test('a few distinct soft impact wisps share the exact waterfall origins and existing spray pass',()=>{
 for(const high of [false,true]){
  const v=cascadeImpactVapour(high),d=cascadeSpray(high),b=cascadeSprayWithVapour(high)
  assert.equal(v.indices.length/6,high?34:18)
  assert.deepEqual(b.vertices.subarray(0,d.vertices.length),d.vertices)
  assert.deepEqual(b.indices.subarray(0,d.indices.length),d.indices)
  for(let i=0;i<v.vertices.length;i+=40){
   const [x,y,z,vx,vy,vz,s,phase]=v.vertices.subarray(i,i+8)
   const nearest=SOURCES.reduce((q,p)=>Math.min(q,Math.hypot(p[0]-x,p[1]-y,p[2]-z)),Infinity)
   assert(nearest<.11);assert(s>.08&&s<.212);assert(vx>.1&&vx<.5&&vy>.10&&vy<.31&&vz<-.05&&vz>-.45)
   assert(phase>=0&&phase<=1)
  }
 }
})
