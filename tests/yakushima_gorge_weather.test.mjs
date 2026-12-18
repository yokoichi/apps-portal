import assert from 'node:assert/strict'
import {test} from 'node:test'
import fs from 'node:fs'
import {decodeRealSummit} from '../yakushima-walk/real-summit.js'
import {gorgePockets,gorgeRayLength,summitAtmosphere} from '../yakushima-walk/summit-atmosphere.js'
const normalize=v=>{const l=Math.hypot(...v);return v.map(k=>k/l)}

test('Anbo humidity pockets are anchored in the actual DEM troughs, not painted on the skyline',()=>{
 const raw=fs.readFileSync(new URL('../yakushima-walk/terrain/okudake.ykd',import.meta.url))
 const {vertices:v}=decodeRealSummit(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength))
 assert.equal(gorgePockets.length,4)
 for(const {centre:[x,y,z],radius:[width,height,length]} of gorgePockets){
   let minDist=Infinity,bottom=NaN
   for(let i=0;i<v.length;i+=10){
     const d=(v[i]-x)**2+(v[i+2]-z)**2
     if(d<minDist){minDist=d;bottom=v[i+1]}
   }
   assert.ok(minDist<45,[x,z,minDist])
   assert.ok(y>bottom+height*.62&&y<bottom+height+7,[x,y,z,bottom])
   assert.ok(height<=13&&length>width*1.08)
 }
})

test('humidity follows depth and does not render through a nearer ridge',()=>{
 const eye=[0,72,552]
 for(const p of gorgePockets){
   const delta=p.centre.map((v,i)=>v-eye[i]),distance=Math.hypot(...delta),ray=normalize(delta)
   const full=gorgeRayLength(eye,ray,4000,p)
   assert.equal(gorgeRayLength(eye,ray,86,p),0)
   assert.equal(gorgeRayLength(eye,ray.map(v=>-v),4000,p),0)
   assert.ok(full>18)
   assert.ok(full>gorgeRayLength(eye,ray,distance,p))
   assert.ok(Math.abs(full*.5-gorgeRayLength(eye,ray,distance,p))<1e-8)
 }
 assert.match(summitAtmosphere,/max\(0\.,hit.y-hit.x\)/)
})
