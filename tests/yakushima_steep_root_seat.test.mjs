import test from 'node:test'
import assert from 'node:assert/strict'
import {needsRootSeat} from '../yakushima-walk/steep-root-seat.js'
import {groundGroveRunner} from '../yakushima-walk/forest-tread.js'
test('a root chord over an eroded hollow is reshaped to the true rendered ground between its joints',()=>{
 const p=[[0,.85,240],[.6,.36,240],[1.4,.16,240],[2.2,.1,240],[2.65,-.13,240]]
 const r=[.26,.18,.12,.078,.018]
 const ground=(x,z)=>-.37*Math.exp(-(((x-1.82)/.29)**2))
 assert(needsRootSeat(p,r,ground))
 assert(!needsRootSeat(p,r,()=>.13))
 const fitted=groundGroveRunner(p,r,ground)
 assert.deepEqual(fitted.points.slice(0,2),p.slice(0,2))
 assert(fitted.points.length>12)
 assert(fitted.points.some((q,i)=>i>3&&q[1]<-.12))
})
test('less tessellation is used for side roots, while the soil-conforming lobes remain',()=>{
 const p=[[0,.85,240],[.6,.36,240],[1.4,.16,240],[2.2,.1,240],[2.65,-.13,240]],r=[.26,.18,.12,.078,.018]
 const ground=x=>-.37*Math.exp(-(((x-1.82)/.29)**2))
 const dense=groundGroveRunner(p,r,ground),side=groundGroveRunner(p,r,ground,.26)
 assert(side.points.length<dense.points.length)
 assert(side.points.some((q,i)=>i>3&&q[1]<-.12))
 assert.deepEqual(side.joins.slice(0,2),dense.joins.slice(0,2))
})
