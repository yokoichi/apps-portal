import test from 'node:test'
import assert from 'node:assert/strict'
import {rillWhitewaterWeight} from '../yakushima-walk/rill-whitewater.js'
test('small whitewater follows only the three actual existing rises, never turning the wide shallow pools white',()=>{
 for(const z of [270.5,278.4,280.4])assert(rillWhitewaterWeight(z,.05,.07)>.45,z)
 for(const z of [268.4,276.2,282.1])assert.equal(rillWhitewaterWeight(z,.05,.07),0)
 assert.equal(rillWhitewaterWeight(270.5,.99,.07),0)
 assert.equal(rillWhitewaterWeight(270.5,.05,.0),0)
})
