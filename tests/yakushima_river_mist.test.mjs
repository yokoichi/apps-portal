import test from 'node:test'
import assert from 'node:assert/strict'
import {mistPockets,integratePocket} from '../yakushima-walk/river-mist.js'
test('moving moisture fades before a visible rock and is absent outside a pocket',()=>{
 const center=[0,0,0],r=[1,1,1],a=[-2,0,0],d=[1,0,0]
 assert.equal(integratePocket([-2,2,0],d,5,center,r),0)
 assert.equal(integratePocket(a,d,.99,center,r),0)
 assert.equal(integratePocket(a,[-1,0,0],5,center,r),0)
 assert(Math.abs(integratePocket(a,d,2,center,r)-2/3)<1e-12)
 assert(Math.abs(integratePocket(a,d,4,center,r)-4/3)<1e-12)
 assert(mistPockets.every(x=>x[3]>0&&x[4]<.55&&x[5]<8&&x[6]<.15))
})
