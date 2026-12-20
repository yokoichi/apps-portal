import test from 'node:test'
import assert from 'node:assert/strict'
import {mossStoneWeight,seatMossStone} from '../yakushima-walk/moss-stone-seat.js'
test('only near moss-path stones receive softer shoulders, with supported low edges',()=>{
 assert.equal(mossStoneWeight(1.8,132,.36),0)
 assert.equal(mossStoneWeight(2.05,286,.36),0)
 assert(mossStoneWeight(2.82,286,.38)>.6)
 assert.equal(mossStoneWeight(8,286,.38),0)
 const p=[2.6,1,286.62], g=(x,z)=>.19*(z-286)+.117*x
 const a=seatMossStone(p,[3.2,1,286],-.22,.42,1,g)
 assert(a[0]>p[0]&&a[0]<3.2&&a[2]<p[2])
 assert(a[1]<g(a[0],a[2]))
 const top=seatMossStone(p,[3.2,1,286],.88,.42,1,g)
 assert(top[1]>.65&&top[1]<=p[1])
 assert.deepEqual(seatMossStone(p,[3.2,1,286],-.22,.42,0,g),p)
})
