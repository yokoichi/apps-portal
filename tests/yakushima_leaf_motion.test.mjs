import assert from 'node:assert/strict'
import test from 'node:test'
import {leafFlex} from '../yakushima-walk/leaf-motion.js'
test('blade movement is restrained, rooted at the petiole and varies across the grove',()=>{
 assert.deepEqual(leafFlex(1,3,270,0,2),[0,0,0])
 let max=0
 for(const x of [-4,0,3])for(let t=0;t<8;t+=.13){
  const a=leafFlex(x,22,282,.9,t)
  max=Math.max(max,Math.hypot(...a))
  assert.notDeepEqual(a,leafFlex(x+2,22,289,.9,t))
 }
 assert.ok(max>.009&&max<.04)
})
