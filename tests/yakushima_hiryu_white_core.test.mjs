import test from 'node:test'
import assert from 'node:assert/strict'
import {hiryuWhiteCore,hiryuPoolTint} from '../yakushima-walk/hiryu-white-core.js'
test('the fast main chute center stays white while thin edges, side films and shallow river retain transparency',()=>{
 assert(hiryuWhiteCore(0,.5,.45,false,false)>.85)
 assert.equal(hiryuWhiteCore(1.12,.5,.45,false,false),0)
 assert.equal(hiryuWhiteCore(0,.5,.45,true,false),0)
 assert.equal(hiryuWhiteCore(0,.5,.45,false,true),0)
 assert.equal(hiryuWhiteCore(0,.5,.01,false,false),0)
 assert.equal(hiryuPoolTint(.05,.75),0)
 assert(hiryuPoolTint(.61,.75)>.1)
})
