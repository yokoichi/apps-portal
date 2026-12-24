import test from 'node:test'
import assert from 'node:assert/strict'
import {localGraniteNear,localGraniteWeight} from '../yakushima-walk/local-granite-forest.js'
test('only exposed dry forest rocks read the same original mineral texture, never either water reach or the opening',()=>{
 for(const z of [0,30,70,132,145,270,282,430,552])assert.equal(localGraniteWeight(z,4,0),0,z)
 for(const z of [175,245,297,373])assert.equal(localGraniteWeight(z,4,0),1,z)
 assert.equal(localGraniteWeight(297,4,.8),0)
 assert.equal(localGraniteWeight(297,20,0),0)
 assert(!localGraniteNear(0)&&!localGraniteNear(132)&&localGraniteNear(148)&&localGraniteNear(552))
})
