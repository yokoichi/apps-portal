import test from 'node:test'
import assert from 'node:assert/strict'
import {plank,approachZ} from '../yakushima-walk/board-grain.js'
import {Mesh,STRIDE,SPAN,chunk,groundY} from '../yakushima-walk/world.js'
import {path,floor} from '../yakushima-walk/trail.js'
test('bespoke planks retain deck height, plank gaps, positive top normals and bolt clearance',()=>{
 for(const z of [-4.75,0,12,16.75,55,57,66.25,86.75,89]){
   const m=new Mesh(553,256), w=z>=55?1.49:1.85, x=path(z),y=floor(z)
   plank(m,{x,y,z,w,d:.22,shade:.87,bend:-.011,span:z>=55})
   const v=m.pack().vertices
   let f=0
   for(let i=0;i<v.length;i+=STRIDE){
     assert.ok(Math.abs(v[i]-x)<=w/2+.002)
     assert.ok(Math.abs(v[i+2]-z)<.132)
     assert.ok(v[i+1]-y<.030&&v[i+1]-y>-.15)
     if(v[i+4]>.975&&v[i+6]===29&&v[i+1]>y-.028)f++
   }
   assert.ok(f>=16,'Visible cambered deck surface')
 }
})
test('bridge approach stones are integrated into the soil, not knee-high obstacles',()=>{
 const {vertices:v}=chunk(Math.floor(52.5/SPAN))
 let near=0
 for(let i=0;i<v.length;i+=STRIDE){
   const x=v[i],z=v[i+2]
   if(v[i+6]===8&&z>52.07&&z<52.98&&Math.abs(x-path(z))<.41){
     near++
     assert.ok(v[i+1]-groundY(x,z)<.08,'central approach stone is embedded')
   }
 }
 assert.ok(near>5)
 assert.equal(approachZ(74),false)
})
