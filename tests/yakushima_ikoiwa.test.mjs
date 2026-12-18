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
