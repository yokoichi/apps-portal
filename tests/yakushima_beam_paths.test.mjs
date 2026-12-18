import assert from 'node:assert/strict'
import test from 'node:test'
import {beamAnchors,beamAt,BEAM_AXIS} from '../yakushima-walk/beam-paths.js'
test('humidity shafts are grounded in named scene sections and fade outside the physical opening',()=>{
 assert.ok(beamAnchors.length>=5)
 for(const [x,y,z,r,len] of beamAnchors){
  const mid=[x+BEAM_AXIS[0]*len*.43,y+BEAM_AXIS[1]*len*.43,z+BEAM_AXIS[2]*len*.43]
  assert.ok(beamAt(mid)>.5)
  assert.ok(beamAt([mid[0]+r*3.1,mid[1],mid[2]])<.30)
  assert.ok(beamAt([x,y-4,z])<.01)
 }
 assert.ok(beamAt([0,70,552])<.01)
})
