import test from 'node:test';import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {decodeMicroShelves,microShelfSites,microShelfAnchor} from '../yakushima-walk/micro-shelves.js'
import {decodeDeadwood,bedDeadwood,deadwoodSites} from '../yakushima-walk/deadwood.js'
import {path,limit} from '../yakushima-walk/trail.js'
import {groundY,wetBank} from '../yakushima-walk/world.js'
test('Six small Blender-authored shelf fungi are rooted to the measured visible original log faces',()=>{
 const data=decodeMicroShelves();assert.equal(data.length,2)
 for(const q of data){
  assert(q.v.length<400&&q.f.length/3<600)
  for(const a of q.v)assert(Math.abs(Math.hypot(...a.n)-1)<.0001)
 }
 const bytes=readFileSync(new URL('../yakushima-walk/hero/deadwood.ykd',import.meta.url)),models=decodeDeadwood(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength))
 let n=0
 for(const s of deadwoodSites){
  const m=bedDeadwood(models,s,groundY),v=m.vertices,original=models[s.kind]
  if(s.kind!==1){assert.equal(v.length,original.vertices.length);continue}
  assert.deepEqual(m.indices.subarray(0,original.indices.length),original.indices)
  for(const a of microShelfSites.filter(x=>x[0]===s.z)){
   const anchor=microShelfAnchor(m,a[1]);assert(anchor)
   const near=[]
   for(let i=original.vertices.length;i<v.length;i+=10){
    const p=v.subarray(i,i+3),N=v.subarray(i+3,i+6)
    assert.equal(v[i+6],84);assert(Math.abs(Math.hypot(...N)-1)<.0001)
    assert(Math.abs(p[0]-path(p[2]))>limit(p[2])+.22)
    assert(p[1]-groundY(p[0],p[2])>.09)
    assert(!wetBank(p[0]-path(p[2]),p[2],.14))
    if(Math.hypot(...p.map((q,j)=>q-anchor.p[j]))<.19)near.push(p)
   }
   assert(near.some(p=>p.reduce((d,x,j)=>d+(x-anchor.p[j])*anchor.N[j],0)<-.006))
   assert(near.some(p=>p.reduce((d,x,j)=>d+(x-anchor.p[j])*anchor.N[j],0)>.035))
  }
  n+=(v.length-original.vertices.length)/10
 }
 assert.equal(n,6*data[0].v.length)
})
