import test from 'node:test'
import assert from 'node:assert/strict'
import {cloudBillowDensity} from '../yakushima-walk/cloud-billow.js'
import {readFileSync} from 'node:fs'
test('volumetric cloud edge erosion preserves a transparent boundary and thick interior',()=>{
 for(const a of [0,.5,1])for(const b of [0,.5,1])for(const c of [0,.5,1])assert.equal(cloudBillowDensity(-.01,a,b,c),0)
 const core=cloudBillowDensity(.92,.58,.51,.40)
 const clearPocket=cloudBillowDensity(.32,.52,.54,.17)
 const texturedRim=cloudBillowDensity(.32,.52,.54,.90)
 assert.ok(core>.90)
 assert.ok(texturedRim>clearPocket+.10)
 assert.ok(texturedRim<core)
})
test('only the existing bounded cloud bank ray integration uses the new density',()=>{
 const source=readFileSync(new URL('../yakushima-walk/summit-atmosphere.js',import.meta.url),'utf8')
 assert.match(source,/cloudBillowDensity\(envelope,wide,fold,grain\)/)
 assert.match(source,/vapourInterval\(ray,dist,centre,radius\)/)
 assert.match(source,/run=\(hit.y-hit.x\)\/5\./)
})
