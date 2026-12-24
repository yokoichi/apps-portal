import test from 'node:test';import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {bridgeGroveSites,bridgeGroveNear} from '../yakushima-walk/bridge-grove.js'
import {decodeMidstory,placeMidstory} from '../yakushima-walk/midstory.js'
import {groundY,wetBank} from '../yakushima-walk/world.js'
import {path,limit,floor} from '../yakushima-walk/trail.js'
test('Six measured side-bank plants are dry, rooted and far outside the real Satsuki bridge, with compact mesh budgets',()=>{
 assert.equal(bridgeGroveSites.length,6);assert(!bridgeGroveNear(0)&&!bridgeGroveNear(128)&&bridgeGroveNear(68))
 const b=readFileSync(new URL('../yakushima-walk/flora/midstory.ykm',import.meta.url)),pack=decodeMidstory(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength))
 let count=0
 for(const site of bridgeGroveSites){
  assert(site.z>55&&site.z<89&&Math.abs(site.d)>8.2)
  const {vertices:v,indices:f}=placeMidstory(pack,site,groundY)
  let roots=0,top=-Infinity
  for(let i=0;i<v.length;i+=10){
   const [x,y,z,nx,ny,nz,k]=v.subarray(i,i+7),h=y-groundY(x,z)
   assert(!wetBank(x-path(z),z,.1))
   assert(Math.abs(x-path(z))>limit(z)+2.5)
   if(h<-.025)roots++
   top=Math.max(top,y);assert(Math.abs(Math.hypot(nx,ny,nz)-1)<.0002)
  }
  assert(roots>3&&top>floor(site.z)-1.05)
  count+=f.length/3
 }
 assert(count<30000,count)
})
