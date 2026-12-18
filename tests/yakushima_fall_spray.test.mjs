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
   assert.ok(y>.45&&y<6.57&&z>35&&z<47&&x<-1.5)
   assert.ok(s>=.008&&s<=.028)
   assert.ok(phase>=0&&phase<=1&&vy>.5&&vx>-.5&&vz<.48)
  }
 }
})

import {chunk, STRIDE} from '../yakushima-walk/world.js'
test('every drop originates on one of the waterfall impact sheets',()=>{
 const {vertices,indices}=chunk(1),sheets=[]
 for(let i=0;i<indices.length;i+=3){
  const a=indices[i]*STRIDE,b=indices[i+1]*STRIDE,c=indices[i+2]*STRIDE
  if([a,b,c].some(k=>vertices[k+6]!==24))continue
  const x=vertices[a],y=vertices[a+1],z=vertices[a+2]
  const dx=vertices[b]-x,dz=vertices[b+2]-z,ex=vertices[c]-x,ez=vertices[c+2]-z
  const det=dx*ez-dz*ex
  if(Math.abs(det)<1e-8)continue
  sheets.push([x,y,z,ez/det,ex/det,dz/det,dx/det,vertices[b+1]-y,vertices[c+1]-y])
 }
 const origins=cascadeSpray(true).vertices
 let unseated=0
 for(let i=0;i<origins.length;i+=40){
  const [px,py,pz]=origins.subarray(i,i+3)
  let best=Infinity
  for(const [x,y,z,ez,ex,dz,dx,dy,ey] of sheets){
   const p=px-x,q=pz-z
   const a=p*ez-q*ex,b=q*dx-p*dz
   if(a>=-.001&&b>=-.001&&a+b<=1.002){
    const gap=py-y-a*dy-b*ey
    if(gap>-.012&&gap<best)best=gap
   }
  }
  if(best>.086)unseated++
 }
 assert.equal(unseated,0)
})
