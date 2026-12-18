import assert from 'node:assert/strict'
import test from 'node:test'
import {cascadeSpray,SOURCES,nearCascadeSpray} from '../yakushima-walk/fall-spray.js'
test('spray uses only the short waterfall reach and remains sub-centimetre to centimetre scale',()=>{
 assert.ok(nearCascadeSpray(37)&&!nearCascadeSpray(0)&&!nearCascadeSpray(90))
 for(const hi of [false,true]){
  const m=cascadeSpray(hi)
  assert.equal(m.vertices.length/10,m.indices.length/6*4)
  assert.equal(m.indices.length,6*SOURCES.length*(hi?46:24))
  for(let i=0;i<m.vertices.length;i+=10){
   const [x,y,z,vx,vy,vz,s,phase]=m.vertices.subarray(i,i+8)
   assert.ok(y>.45&&y<5.10&&z>35&&z<47&&x<-1.5)
   assert.ok(s>=.008&&s<=.028)
   assert.ok(phase>=0&&phase<=1&&vy>.5&&vx>-.5&&vz<.48)
  }
 }
})
