import assert from 'node:assert/strict'
import test from 'node:test'
import {beamAnchors,beamAt,BEAM_AXIS,beamSpan} from '../yakushima-walk/beam-paths.js'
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

test('finite shaft rays resolve the thin interval, stop behind rocks and handle a beam-parallel ray',()=>{
 for(const anchor of beamAnchors){
   const ahead=anchor.slice(0,3).map((a,i)=>a-2.4*BEAM_AXIS[i])
   const along=beamSpan(ahead,BEAM_AXIS,anchor,30)
   assert.ok(along&&Math.abs(along[0]-2.4)<1e-9&&Math.abs(along[1]-(2.4+anchor[4]))<1e-9)
   assert.equal(beamSpan(ahead,BEAM_AXIS,anchor,1.7),null)
   const p=anchor.slice(0,3).map((a,i)=>a+4.*BEAM_AXIS[i])
   const t=[BEAM_AXIS[2],0,-BEAM_AXIS[0]]
   const d=t.map(v=>v/Math.hypot(...t)),eye=p.map((a,i)=>a-d[i]*3)
   const side=beamSpan(eye,d,anchor,20)
   assert.ok(side&&side[0]<3.&&side[1]>3.)
 }
})
