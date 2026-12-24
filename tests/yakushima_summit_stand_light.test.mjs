import test from 'node:test';import assert from 'node:assert/strict'
import {summitTissueWeight,summitTissueTint} from '../yakushima-walk/summit-stand-light.js'
test('Sub-crown light and stand pigment are local to the visible upper crowns and retain the existing DEM skirt',()=>{
 assert.equal(summitTissueWeight(48,50,0,0,0),0)
 assert.equal(summitTissueWeight(46,50,.8,0,0),0)
 assert.equal(summitTissueWeight(48,350,.8,0,0),0)
 assert.equal(summitTissueWeight(48,50,.8,.2,1),0)
 assert(summitTissueWeight(48,55,.8,0,0)>.75)
 const shadow=summitTissueTint(.34,.22,.24,.70,.2),lit=summitTissueTint(.61,.82,.76,.70,.85)
 assert(lit[1]>shadow[1]);assert(shadow[2]/shadow[1]>lit[2]/lit[1])
})
