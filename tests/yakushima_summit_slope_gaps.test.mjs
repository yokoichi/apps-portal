import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {decodeRealSummit} from '../yakushima-walk/real-summit.js'
import {summitCanopy} from '../yakushima-walk/summit-canopy.js'
import {roundNearCrowns} from '../yakushima-walk/summit-crown-domes.js'
import {fillVisibleSummitFloor,makeSummitFloorSampler} from '../yakushima-walk/summit-forest-floor.js'
import {summitCrownLobes} from '../yakushima-walk/summit-lobe-clusters.js'
import {fillSteepSummitGaps} from '../yakushima-walk/summit-slope-gaps.js'
test('additional real shaded-slope understory crowns sit in visible DEM gaps, preserve every existing crown and DEM skyline',()=>{
 const d=readFileSync(new URL('../yakushima-walk/terrain/okudake.ykd',import.meta.url)),dem=decodeRealSummit(d.buffer.slice(d.byteOffset,d.byteOffset+d.byteLength))
 const o=summitCanopy(dem),prior=summitCrownLobes(o,fillVisibleSummitFloor(dem,o,roundNearCrowns(dem,o))),m=fillSteepSummitGaps(dem,prior)
 assert.deepEqual(m.vertices.subarray(0,prior.vertices.length),prior.vertices)
 assert.deepEqual(m.indices.subarray(0,prior.indices.length),prior.indices)
 const map=makeSummitFloorSampler(dem)
 let peaks=0
 for(let i=prior.vertices.length;i<m.vertices.length;i+=10){
   const [x,y,z,nx,ny,nz,k,t,h]=m.vertices.subarray(i,i+10),g=map.at(x,z)
   assert(g&&k===48);assert(Math.abs(Math.hypot(nx,ny,nz)-1)<.001)
   if(h===0)assert(y<g.height-.08)
   if(h===1){
     peaks++;assert(g.alt<.80&&g.ny>.35&&map.visible(g,y))
     assert(y-g.height>.12&&y-g.height<1.5)
     assert(!(g.river>.068&&Math.abs(g.drain)<17))
   }
 }
 assert(peaks>1200&&peaks<2400,peaks)
 assert((m.indices.length-prior.indices.length)/3<=18600)
})
