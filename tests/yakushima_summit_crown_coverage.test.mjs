import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {decodeRealSummit} from '../yakushima-walk/real-summit.js'
import {summitCanopy} from '../yakushima-walk/summit-canopy.js'
test('the visible middle slope covers more distinct crown patches at the same 30,800 triangle summit budget',()=>{
 const raw=readFileSync(new URL('../yakushima-walk/terrain/okudake.ykd',import.meta.url))
 const dem=decodeRealSummit(Uint8Array.from(raw).buffer),{vertices:v,indices}=summitCanopy(dem)
 const cells=new Set()
 let left=0,right=0,apex=0
 for(let i=0;i<v.length;i+=10){
  const x=v[i],z=v[i+2],d=Math.hypot(x,z-552)
  if(v[i+8]!==1||d<45||d>=145)continue
  cells.add(Math.floor(x/3)+':'+Math.floor(z/3))
  if(x<0)left++;else right++
  apex++
 }
 assert.ok(cells.size>=990,JSON.stringify({coverage:cells.size,apex,left,right}))
 assert.ok(left>400&&right>400)
 assert.ok(indices.length/3<=30800)
 // Preserve every original seaming crown and all distant shoulders.
 const protectedHash=createHash('sha256');let original=0
 for(let i=0;i<v.length/10;){
  let end=i+1
  while(end<v.length/10&&v[end*10+8]!==1)end++
  const d=Math.hypot(v[i*10],v[i*10+2]-552)
  if(d<45||d>=145){
    protectedHash.update(Buffer.from(v.buffer,v.byteOffset+i*40,(end-i)*40))
    original++
  }
  i=end
 }
 assert.equal(original,1866)
 assert.equal(protectedHash.digest('hex'),'773c2ef2664270c4eb52f9a237b7c9d5b811f76bc64dc421987f93bdbfffe67f')
})
