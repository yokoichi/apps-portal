import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {evergreenSites,evergreenNear,decodeEvergreen,placeEvergreen} from '../yakushima-walk/evergreen.js'
import {path,floor,limit} from '../yakushima-walk/trail.js'
import {STRIDE,groundY,wetBank} from '../yakushima-walk/world.js'
const input=fs.readFileSync(new URL('../yakushima-walk/flora/evergreen-shrubs.ykb',import.meta.url))
const data=decodeEvergreen(input.buffer.slice(input.byteOffset,input.byteOffset+input.byteLength))
test('two original Blender shrubs use actual leaf meshes, below 256 KiB',()=>{
 assert.equal(data.length,2)
 assert.ok(input.length<256*1024)
 for(const [i,p] of data.entries()){
  let min=100,max=-100,leaves=0
  for(let k=0;k<p.vertices.length;k+=STRIDE){
   const y=p.vertices[k+1],kind=p.vertices[k+6]
   min=Math.min(min,y);max=Math.max(max,y)
   if(kind===(i===0?54:58))leaves++
   assert.ok(Math.abs(Math.hypot(...p.vertices.subarray(k+3,k+6))-1)<.00002)
  }
  assert.ok(min<-.14&&max>1.22&&leaves>1200)
 }
})
test('shrubs have buried feet, clear the walkway, and do not sprout out of the stream',()=>{
 for(const site of evergreenSites){
  assert.ok(!wetBank(site.d,site.z,.22),JSON.stringify(site))
  const {vertices:v}=placeEvergreen(data,site,groundY)
  let anchored=0
  for(let i=0;i<v.length;i+=STRIDE){
   const [x,y,z]=v.subarray(i,i+3)
   if(v[i+6]===42&&y<groundY(x,z)-.063)anchored++
   if(y>floor(z)+.20&&y<floor(z)+2.28)
    assert.ok(Math.abs(x-path(z))>limit(z)+.24,JSON.stringify({site,x,y,z}))
  }
  assert.ok(anchored>8)
 }
 assert.equal(evergreenNear(0),false)
 assert.equal(evergreenNear(552),false)
})
