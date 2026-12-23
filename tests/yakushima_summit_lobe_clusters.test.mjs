import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {decodeRealSummit} from '../yakushima-walk/real-summit.js'
import {summitCanopy} from '../yakushima-walk/summit-canopy.js'
import {roundNearCrowns} from '../yakushima-walk/summit-crown-domes.js'
import {fillVisibleSummitFloor} from '../yakushima-walk/summit-forest-floor.js'
import {summitCrownLobes,makeCrownTopSampler} from '../yakushima-walk/summit-lobe-clusters.js'
test('actual nearest crowns gain embedded irregular small foliage lobes, with original mesh and DEM unchanged',()=>{
 const terrain=decodeRealSummit(Uint8Array.from(readFileSync(new URL('../yakushima-walk/terrain/okudake.ykd',import.meta.url))).buffer)
 const original=summitCanopy(terrain),prior=fillVisibleSummitFloor(terrain,original,roundNearCrowns(terrain,original))
 const top=makeCrownTopSampler(prior),after=summitCrownLobes(original,prior)
 assert.deepEqual(after.vertices.subarray(0,prior.vertices.length),prior.vertices)
 assert.deepEqual(after.indices.subarray(0,prior.indices.length),prior.indices)
 const n=(after.indices.length-prior.indices.length)/3
 assert(n>2500&&n<=8000,n)
 let rims=0,apex=0
 for(let i=prior.vertices.length;i<after.vertices.length;i+=10){
  const [x,y,z,nx,ny,nz,kind,tint,part]=after.vertices.subarray(i,i+10)
  const seat=top(x,z)
  assert(Number.isFinite(seat));assert(kind===48)
  assert(Math.hypot(x,z-552)<133);assert(Math.abs(Math.hypot(nx,ny,nz)-1)<.001)
  if(part<.53){rims++;assert(y<seat-.015)}
  if(part>.97){apex++;assert(y>seat+.06&&y<seat+.72)}
 }
 assert(rims>1000&&apex>140)
})
