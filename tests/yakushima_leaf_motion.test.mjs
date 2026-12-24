import assert from 'node:assert/strict'
import test from 'node:test'
import {leafFlex,windAt} from '../yakushima-walk/leaf-motion.js'
test('blade movement is restrained, rooted at the petiole and varies across the grove',()=>{
 assert.deepEqual(leafFlex(1,3,270,0,2),[0,0,0])
 let max=0
 for(const x of [-4,0,3])for(let t=0;t<8;t+=.13){
  const a=leafFlex(x,22,282,.9,t)
  max=Math.max(max,Math.hypot(...a))
  assert.notDeepEqual(a,leafFlex(x+2,22,289,.9,t))
 }
 assert.ok(max>.009&&max<.046)
})

test('nearby leaves respond to the same travelling gust before individual flutter',()=>{
 let coherence=0,span=0
 for(let t=0;t<35;t+=.11){
   const a=windAt(.3,24.,280.1,t),b=windAt(.64,24.1,280.55,t)
   const c=windAt(.2,24.,330.1,t)
   coherence+=Math.abs(a[0]-b[0]);span+=Math.abs(a[0]-c[0])
   assert.ok(a.every(v=>Math.abs(v)<=1.))
 }
 assert.ok(span>coherence*12)
})

test('small fern pinnae and pendant moss bend by millimetres, not whole blade lengths',()=>{
 let fern=0,moss=0
 for(const z of [114,168,246,282,322,375])for(const x of [-4,0,4])for(let t=0;t<48;t+=.11){
   const v=Math.hypot(...leafFlex(x,4,z,1,t))
   fern=Math.max(fern,v*.16);moss=Math.max(moss,v*.065)
 }
 assert.ok(fern>.002&&fern<.009,fern)
 assert.ok(moss>.001&&moss<.004,moss)
})
