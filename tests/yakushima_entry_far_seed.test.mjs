import test from 'node:test'
import assert from 'node:assert/strict'
import {decodeEntryFarSeed} from '../yakushima-walk/entry-far-seed.js'
import {entryFarSeedData} from '../yakushima-walk/entry-far-seed-data.js'
import {groundY} from '../yakushima-walk/world.js'
test('the entrance silhouette is a bounded original mesh, already inside the JS bundle, with seated actual terrain points',async()=>{
 assert(entryFarSeedData.length>1000&&entryFarSeedData.length<=100000)
 const {vertices:v,indices:f}=await decodeEntryFarSeed()
 assert(f.length/3>1200&&f.length/3<=4800)
 let terrain=0,foliage=0,wood=0
 for(let i=0;i<v.length;i+=10){
  const [x,y,z,nx,ny,nz,k]=v.subarray(i,i+10)
  assert(z>=65&&z<=105);assert(Math.abs(Math.hypot(nx,ny,nz)-1)<.001)
  if(k===0){terrain++;assert(Math.abs(y-groundY(x,z))<.10)}
  else if([6,25,40].includes(k))foliage++
  else wood++
 }
 assert(terrain>300&&foliage>120&&wood>100,{terrain,foliage,wood})
 await assert.rejects(decodeEntryFarSeed('invalid'))
})
