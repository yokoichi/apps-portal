import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {decodeRealSummit} from '../yakushima-walk/real-summit.js'
import {partitionRelief,visibleRelief,reliefSupport} from '../yakushima-walk/relief-clip.js'

const uri=new URL('../yakushima-walk/terrain/okudake.ykd',import.meta.url)
const terrain=()=>decodeRealSummit(Uint8Array.from(readFileSync(uri)).buffer)
const pairs=(arr)=>Array.from({length:arr.length/3},(_,k)=>{
 return `${arr[k*3]}:${arr[k*3+1]}:${arr[k*3+2]}`
}).sort()

test('every surveyed triangle is rendered from the same elevation samples, with safe swept bounds',()=>{
 const whole=terrain(),split=partitionRelief(whole)
 assert.equal(split.vertices,whole.vertices)
 assert.equal(split.indices.length,whole.indices.length)
 assert.deepEqual(pairs(split.indices),pairs(whole.indices))
 assert.equal(split.sections.length,32)
 assert.equal(split.sections.reduce((sum,it)=>sum+it.count,0),whole.indices.length)
 for(const section of split.sections)for(let i=section.first;i<section.first+section.count;i+=29){
   const j=split.indices[i]*10
   const x=split.vertices[j],y=split.vertices[j+1],z=split.vertices[j+2]-552
   const vx=Math.sin(i*.721),vy=Math.sin(i*.179)*1.26,vz=Math.cos(i*.829)
   assert(vx*x+vy*y+vz*z<=reliefSupport(section,vx,vy,vz)+.34)
 }
})
test('the far relief has real sectors behind the viewer without hiding the skyline seam',()=>{
 const whole=terrain(),split=partitionRelief(whole)
 for(const zoom of [.82,1.,2.35,2.5])for(const yaw of [0,Math.PI/2,Math.PI,-Math.PI/2,Math.PI-.002]){
   const F=[Math.sin(yaw),0,Math.cos(yaw)],R=[Math.cos(yaw),0,-Math.sin(yaw)],U=[0,1,0]
   const all=whole.indices.length
   const visible=split.sections.filter(r=>visibleRelief(r,[0,71.16,552],F,R,U,1.54*zoom*.63,1.54*zoom))
   const sent=visible.reduce((sum,r)=>sum+r.count,0)
   assert(sent>all*.07&&sent<all*.60,[yaw,zoom,sent,all])
 }
})
