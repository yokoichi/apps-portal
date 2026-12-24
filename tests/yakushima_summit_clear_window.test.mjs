import test from 'node:test'
import assert from 'node:assert/strict'
import {summitClearWindow} from '../yakushima-walk/summit-clear-window.js'
test('a real world-space sun gap reaches the near and right wooded slopes, not the rock, river, or distant crest',()=>{
 assert(summitClearWindow(-19,612,72,.9,.1,.7,0,0)>.39)
 assert(summitClearWindow(-57,737,203,.9,.1,.7,0,0)>.28)
 assert(summitClearWindow(140,720,220,.9,.1,.7,0,0)>.45)
 assert(summitClearWindow(-150,800,290,.9,.1,.7,0,0)<.18)
 assert.equal(summitClearWindow(-4,554,10,.9,.1,.7,0,0),0)
 assert.equal(summitClearWindow(-19,612,72,.9,.1,.7,1,0),0)
 assert.equal(summitClearWindow(-19,612,72,.9,.1,.7,0,1),0)
 assert.equal(summitClearWindow(-19,612,1300,.9,.1,.7,0,0),0)
})
