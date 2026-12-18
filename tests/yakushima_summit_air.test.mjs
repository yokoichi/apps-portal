import assert from 'node:assert/strict'
import {test} from 'node:test'
import {summitExtinction,summitAirGLSL} from '../yakushima-walk/summit-air.js'
import {summitAtmosphere} from '../yakushima-walk/summit-atmosphere.js'

test('summit air deepens with distance, stays out of the immediate ledge and clears along high ridges',()=>{
 assert.equal(summitExtinction(71,70,4),0)
 const sections=[70,180,360,620,980,1500,2400].map(d=>summitExtinction(71,24,d))
 assert.ok(sections.every((v,i)=>v>=0&&v<1&&(!i||v>sections[i-1])))
 assert.ok(sections[3]>.35&&sections[3]<.59)
 assert.ok(summitExtinction(71,22,530)>summitExtinction(71,198,530))
 assert.match(summitAirGLSL,/return land\*trans\+pigment\*\(1\.-trans\)/)
 assert.match(summitAtmosphere,/min\(distance,\(-b\+d\)\/a\)/)
})
