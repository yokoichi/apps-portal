import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {decodeRealSummit} from '../yakushima-walk/real-summit.js'
import {summitCanopy} from '../yakushima-walk/summit-canopy.js'
import {roundNearCrowns} from '../yakushima-walk/summit-crown-domes.js'
import {fillVisibleSummitFloor,makeSummitFloorSampler} from '../yakushima-walk/summit-forest-floor.js'
test('the summit gap canopy is planted on actual local DEM triangles, preserves all original crowns and adds only in-radius visible crowns',()=>{
 const raw=readFileSync(new URL('../yakushima-walk/terrain/okudake.ykd',import.meta.url))
 const terrain=decodeRealSummit(Uint8Array.from(raw).buffer)
 const sample=makeSummitFloorSampler(terrain)
 const original=summitCanopy(terrain),rounded=roundNearCrowns(terrain,original),newer=fillVisibleSummitFloor(terrain,original,rounded)
 assert.deepEqual(newer.vertices.subarray(0,rounded.vertices.length),rounded.vertices)
 assert.deepEqual(newer.indices.subarray(0,rounded.indices.length),rounded.indices)
 const count=(newer.indices.length-rounded.indices.length)/3
 assert(count>6000&&count<=15600,count)
 let crowns=0,minD=Infinity,maxD=0,minH=Infinity,above=0
 for(let i=rounded.vertices.length;i<newer.vertices.length;i+=10){
  const [x,y,z,nx,ny,nz,k,t,part]=newer.vertices.subarray(i,i+10),d=Math.hypot(x,z-552),g=sample.at(x,z)
  assert(k===48&&g&&Number.isFinite(g.height));assert(Math.abs(Math.hypot(nx,ny,nz)-1)<.001)
  if(part===0){assert(y<g.height-.02);minH=Math.min(minH,g.height-y)}
  if(part===1){crowns++;minD=Math.min(minD,d);maxD=Math.max(maxD,d);assert(g.height<58&&d>34&&d<220);assert(y-g.height>.2&&y-g.height<2.25)}
 }
 assert(crowns>800,JSON.stringify({crowns,count,minD,maxD,minH}))
 console.log({crowns,count,minD,maxD,minH})
 for(const index of newer.indices)assert(index<newer.vertices.length/10)
})
