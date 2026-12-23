import assert from 'node:assert/strict'
import test from 'node:test'
import {mossFiberResponse,mossFiberGLSL} from '../yakushima-walk/moss-fiber-light.js'
test('porous moss has micro-shadowed cavities face on and a softer grazing response',()=>{
 const a=mossFiberResponse(1,4,1,.2,.75,.2,.6)
 const b=mossFiberResponse(1,4,.05,.2,.75,.2,.6)
 assert.ok(a[0]<.86);assert.ok(b[0]>.96)
 assert.ok(b[1]>a[1]&&b[2]>a[2])
 const clean=mossFiberResponse(1,4,1,.8,.75,.9,.6)
 assert.ok(clean[0]>a[0])
})
test('light-wrapped fiber tips require actual light and moss coverage, and fade with distance',()=>{
 assert.deepEqual(mossFiberResponse(0,4,.2,.5,.8,.15,.2),[1,0,0])
 assert.deepEqual(mossFiberResponse(1,50,.2,.5,.8,.15,.2),[1,0,0])
 assert.equal(mossFiberResponse(1,4,.2,.5,0,.15,.2)[1],0)
 assert.equal(mossFiberResponse(1,4,.2,.5,0,.15,.2)[2],0)
 assert.ok(mossFiberResponse(1,4,.2,-.1,.8,.15,.2)[1]>0)
 assert.equal(mossFiberResponse(1,4,.2,-.6,.8,.15,.2)[1],0)
 for(let i=0;i<100;i++){
  const a=mossFiberResponse(1,4,i/99,(i/99)*2-1,1,.3,1)
  assert.ok(a[0]>=.65&&a[0]<=1&&a[1]>=0&&a[1]<.27&&a[2]>=0&&a[2]<.23)
 }
 assert.match(mossFiberGLSL,/vec3 mossFiberResponse/)
})
