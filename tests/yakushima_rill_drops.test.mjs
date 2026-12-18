import test from 'node:test'
import assert from 'node:assert/strict'
import {rainDropSites,dropRing,rillDropGLSL} from '../yakushima-walk/rill-drops.js'
import {groundY} from '../yakushima-walk/world.js'
import {waterOptics} from '../yakushima-walk/optics.js'
test('leaf-drip rings originate inside the shallow basins, not on the trail or under rocks',()=>{
 for(const site of rainDropSites){
   let {x,z,level,period,phase,across}=site
   assert(level-groundY(x,z)>.17)
   assert(Math.abs(across)<.54)
   assert(dropRing(x,z,period-phase-.001,site).light===0)
   const t=period-phase+.54
   assert.equal(dropRing(x+.83,z,t,site).light,0)
   const radius=.036+.47*.54
   const ring=dropRing(x+radius,z-.063*.54,t,site)
   assert(ring.light>.42&&ring.light<1)
   assert(dropRing(x+radius,z,t+.95,site).light===0)
 }
 assert(waterOptics.includes(rillDropGLSL))
 assert(waterOptics.includes('if(seep&&distanceToWater<13.'))
})
