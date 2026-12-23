import test from 'node:test'
import assert from 'node:assert/strict'
import {causticFocus} from '../yakushima-walk/caustic-focus.js'
import {bedLightWeight} from '../yakushima-walk/bed-light.js'
test('wave curvature concentrates light in valid shallow water, with bounded smooth time changes',()=>{
 let hits=0,shade=0,largest=0
 for(let x=0;x<2;x+=.05)for(let z=0;z<2;z+=.05){
  const n=causticFocus([x,z],3.4,.34)
  assert(n>=0&&n<=1&&Number.isFinite(n))
  assert.equal(causticFocus([x,z],3.4,0),0)
  if(n>.55)hits++
  if(n<.06)shade++
  largest=Math.max(largest,Math.abs(n-causticFocus([x,z],3.416,.34)))
 }
 assert(hits>20&&shade>200,{hits,shade})
 assert(largest<.5,largest)
 assert.equal(bedLightWeight(.31,.1,4,.0),0)
})
