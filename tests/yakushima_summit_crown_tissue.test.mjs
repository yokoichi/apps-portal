import test from 'node:test'
import assert from 'node:assert/strict'
import {nearCrownTissue,nearRidgeTissue} from '../yakushima-walk/summit-crown-tissue.js'
test('nearest actual tree crowns get leaf-scale relief that disappears into the far range',()=>{
 assert(nearCrownTissue(40,.1)>.62)
 assert(nearCrownTissue(80,.8)<nearCrownTissue(40,.1))
 assert.equal(nearCrownTissue(260,.1),0)
 assert.equal(nearCrownTissue(40,1),0)
})
test('middle-slope woodland receives bounded detail but river, close lip and far ridges stay out',()=>{
 assert.equal(nearRidgeTissue(12,.1,.8),0)
 assert(nearRidgeTissue(100,.1,.8)>.22)
 assert.equal(nearRidgeTissue(480,.1,.8),0)
 assert.equal(nearRidgeTissue(100,1,.8),0)
})
