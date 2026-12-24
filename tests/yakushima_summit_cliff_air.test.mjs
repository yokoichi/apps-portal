import test from 'node:test';import assert from 'node:assert/strict'
import {cliffLedgeShade,cliffWallWeight} from '../yakushima-walk/summit-cliff-air.js'
test('New reflected cliff fill uses only near steep non-river terrain and goes to zero at the distant landscape',()=>{
 assert(cliffWallWeight(32,45,.34,.8,0)>.7)
 for(const x of [[9,45,.3,.8,0],[85,45,.3,.8,0],[32,72,.3,.8,0],[32,45,.9,.8,0],[32,45,.3,-.1,0],[32,45,.3,.8,1]])assert.equal(cliffWallWeight(...x),0)
 assert(cliffLedgeShade(.48,.65,.62)>.4)
 assert.equal(cliffLedgeShade(.05,.65,.62),0)
 assert.equal(cliffLedgeShade(.95,.65,.62),0)
})
