import test from 'node:test'
import assert from 'node:assert/strict'
import {laceWeight,laceGLSL} from '../yakushima-walk/cascade-lace.js'
test('capillary streaks are localized to the wet, steep center of the main fall',()=>{
 assert(laceWeight(0,.52,.54,8)>.97)
 for(const [x,y,s,d] of [[1.2,.52,.54,8],[0,0,.54,8],[0,.52,.03,8],[0,.52,.54,40]])assert.equal(laceWeight(x,y,s,d),0)
 assert(laceWeight(.52,.52,.4,15)<laceWeight(.18,.52,.4,11))
 assert.match(laceGLSL,/cascadeLace/)
})
