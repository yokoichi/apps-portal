import test from 'node:test'
import assert from 'node:assert/strict'
import {clearStreamWindow} from '../yakushima-walk/stream-clearwater.js'
test('clear granite river windows attenuate less only when bed ray is valid and water is shallow',()=>{
 const clear=clearStreamWindow(.31,.08,6,.96,1,.50,0)
 assert.ok(clear>.5)
 assert.equal(clearStreamWindow(0,.05,4,1,1,.7,0),0)
 assert.equal(clearStreamWindow(.31,.08,6,0,1,.50,0),0)
 assert.equal(clearStreamWindow(.31,.85,6,1,1,.50,0),0)
 assert.equal(clearStreamWindow(2,.08,6,1,1,.50,0),0)
 assert.equal(clearStreamWindow(.31,.08,40,1,1,.50,0),0)
 assert.equal(clearStreamWindow(.31,.08,6,1,0,.50,0),0)
 assert.equal(clearStreamWindow(.31,.08,6,1,1,.50,1),0)
})
