import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {decodeRealSummit} from '../yakushima-walk/real-summit.js'
import {summitCanopy} from '../yakushima-walk/summit-canopy.js'
import {roundNearCrowns} from '../yakushima-walk/summit-crown-domes.js'

test('sunlit near crowns receive rounded shoulders without changing base crown vertices, river or skyline',()=>{
 const bytes=readFileSync(new URL('../yakushima-walk/terrain/okudake.ykd',import.meta.url))
 const dem=decodeRealSummit(Uint8Array.from(bytes).buffer)
 const base=summitCanopy(dem),n=base.vertices.length/10
 const next=roundNearCrowns(dem,base)
 assert.deepEqual(next.vertices.subarray(0,n*10),base.vertices)
 const added=(next.indices.length-base.indices.length)/3
 assert(added>1600&&added<=3600,added)
 assert.equal(next.indices.length/3,base.indices.length/3+added)
 let newPoints=0
 for(let i=n*10;i<next.vertices.length;i+=10){
  const v=next.vertices.subarray(i,i+10),d=Math.hypot(v[0],v[2]-552)
  assert(d>23&&d<90&&v[6]===48&&v[8]>.25&&v[8]<.95)
  assert(Math.abs(Math.hypot(v[3],v[4],v[5])-1)<.0001)
  newPoints++
 }
 assert.equal(added,newPoints*2)
 for(const index of next.indices)assert(index>=0&&index<next.vertices.length/10)
})
