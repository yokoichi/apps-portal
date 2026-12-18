import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {decodeIkoiwa,placeIkoiwa,ikoiwaSites,ikoiwaNear} from '../yakushima-walk/ikoiwa.js'
import {path,limit} from '../yakushima-walk/trail.js'
import {groundY,wetBank} from '../yakushima-walk/world.js'
const b=fs.readFileSync(new URL('../yakushima-walk/flora/ikoiwa.yki',import.meta.url))
const mesh=decodeIkoiwa(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength))
test('the broad entrance landmark is small, bedded on the far bank and away from the walking path',()=>{
 const placed=placeIkoiwa(mesh,ikoiwaSites[0],groundY)
 let anchored=0,above=0,moss=0,channel=0,n=placed.vertices.length/10
 for(let i=0;i<placed.vertices.length;i+=10){
  const [x,y,z,,,,k]=placed.vertices.subarray(i,i+7),d=x-path(z),h=y-groundY(x,z)
  assert.ok(d<-limit(z)-5.0)
  if(wetBank(d,z,.0))channel++
  if(k===43)moss++
  if(h<-.16)anchored++
  if(h>.39)above++
 }
 assert.ok(channel<n*.03&&moss>640&&anchored>300&&above>750,JSON.stringify({channel,n,moss,anchored,above}))
 assert.ok(b.length<160000&&!ikoiwaNear(0))
})

test('each flatter rock sheet is individually rooted, with separate planted seams',()=>{
 const {vertices:v,indices:f}=placeIkoiwa(mesh,ikoiwaSites[0],groundY)
 const n=v.length/10,roots=Int32Array.from({length:n},(_,i)=>i)
 function parent(i){
  while(roots[i]!==i){roots[i]=roots[roots[i]];i=roots[i]}
  return i
 }
 for(let i=0;i<f.length;i+=3){
  const [a,b,c]=f.subarray(i,i+3)
  roots[parent(c)]=roots[parent(a)]
  roots[parent(b)]=roots[parent(a)]
 }
 const parts=new Map()
 let leaves=0
 for(let j=0;j<n;j++){
  const i=j*10,[x,y,z,,,,k]=v.subarray(i,i+7),r=parent(j)
  if(k===58)leaves++
  if(k!==66)continue
  const h=y-groundY(x,z)
  if(!parts.has(r))parts.set(r,[h,0])
  const C=parts.get(r)
  C[0]=Math.min(C[0],h);C[1]++
 }
 assert.equal(parts.size,5)
 for(const [lowest,number] of parts.values()){
  assert(lowest<-.64&&number>300,{lowest,number})
 }
 assert(leaves>460&&leaves<1500)
})
