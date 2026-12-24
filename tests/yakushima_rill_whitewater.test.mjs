import test from 'node:test'
import assert from 'node:assert/strict'
import {rillWhitewaterWeight} from '../yakushima-walk/rill-whitewater.js'
test('small whitewater follows only the three actual existing rises, never turning the wide shallow pools white',()=>{
 for(const z of [270.5,278.4,280.4])assert(rillWhitewaterWeight(z,.05,.07)>.45,z)
 for(const z of [268.4,276.2,282.1])assert.equal(rillWhitewaterWeight(z,.05,.07),0)
 assert.equal(rillWhitewaterWeight(270.5,.99,.07),0)
 assert.equal(rillWhitewaterWeight(270.5,.05,.0),0)
})

test('fast rill foam has broken clear portions, aerated patches and bounded opacity on the same elevation break',async()=>{
 const {rillBrokenFoam}=await import('../yakushima-walk/rill-whitewater.js')
 assert(rillBrokenFoam(1,1,.1,.1)<.12)
 assert(rillBrokenFoam(1,1,.8,.9)>.42)
 assert(rillBrokenFoam(1,1,1,1)<.75)
 assert.equal(rillBrokenFoam(0,1,.9,.9),0)
 assert.equal(rillBrokenFoam(1,0,.9,.9),0)
})
