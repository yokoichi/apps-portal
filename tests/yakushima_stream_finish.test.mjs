import test from 'node:test'
import assert from 'node:assert/strict'
import {streamFinish,streamFinishGLSL} from '../yakushima-walk/stream-finish.js'

test('a clear shallow pocket is localized and never flattens the deep or aerated flow',()=>{
 const near=streamFinish(.22,.12,4,1,.74)
 assert(near.granite>.45&&near.band<.3)
 assert.equal(streamFinish(0,.3,4,1,.6).granite,0)
 assert.equal(streamFinish(.23,.8,4,1,.6).granite,0)
 assert.equal(streamFinish(.23,.1,4,0,.6).granite,0)
 const deep=streamFinish(.92,.16,4,.9,.68)
 assert(deep.granite<.5&&deep.band>.65)
 assert.deepEqual(streamFinish(.71,.16,27,1,.68),{granite:0,band:0})
 assert.match(streamFinishGLSL,/vec2 streamFinish/)
})
