import test from 'node:test'
import assert from 'node:assert/strict'
import {interlockWeight,canopyReliefStrength} from '../yakushima-walk/summit-interlock.js'
test('overlapping canopy layers preferentially preserve the upper crown instead of averaging away canopy structure',()=>{
 assert(interlockWeight(.8,.3,.5,.9)<.09)
 assert(interlockWeight(.25,.83,.5,.9)>.91)
 assert(Math.abs(interlockWeight(.5,.5,.35,0)-.35)<1e-10)
 assert.equal(canopyReliefStrength(15,.3,.8),0)
 assert(canopyReliefStrength(110,.25,.8)>.8)
 assert.equal(canopyReliefStrength(700,.25,.8),0)
 assert.equal(canopyReliefStrength(100,1,.9),0)
})
