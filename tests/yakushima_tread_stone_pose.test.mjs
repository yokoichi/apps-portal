import test from 'node:test'
import assert from 'node:assert/strict'
import {treadStonePose} from '../yakushima-walk/moss-stone-seat.js'
test('the edge boulders are irregularly seated outside the former footprint',()=>{
 for(let i=0;i<60;i++)for(const side of [-1,1]){
  const d=side*(.56+i/105),z=271+i*.51
  const v=treadStonePose(d,z,.37,.22,.38)
  assert.equal(Math.sign(v.d),side)
  assert(Math.abs(v.d)-v.rx>=Math.abs(d)-.37)
  assert(v.ry<.22&&v.rx<.37)
  assert(Math.abs(v.z-z)<.19)
 }
 assert.notEqual(treadStonePose(.9,275,.37,.22,.38).z-275,treadStonePose(.9,278,.37,.22,.38).z-278)
})
