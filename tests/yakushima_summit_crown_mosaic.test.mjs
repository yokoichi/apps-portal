import test from 'node:test'
import assert from 'node:assert/strict'
import {crownMosaicWeight} from '../yakushima-walk/summit-crown-mosaic.js'
test('secondary leaf cluster variation is strictly near actual tree crowns and cannot tint the DEM, far skyline or river',()=>{
 assert(crownMosaicWeight(48,50,.3)>.6)
 assert(crownMosaicWeight(48,110,.3)<crownMosaicWeight(48,50,.3))
 assert.equal(crownMosaicWeight(48,180,.3),0)
 assert.equal(crownMosaicWeight(48,50,1),0)
 assert.equal(crownMosaicWeight(46,50,.3),0)
})
