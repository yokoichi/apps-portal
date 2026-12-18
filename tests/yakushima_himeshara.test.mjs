import fs from 'node:fs'
import assert from 'node:assert/strict'
import test from 'node:test'
import {decodeHimeshara,placeHimeshara,himesharaSites,himesharaNear} from '../yakushima-walk/himeshara.js'
import {groundY,STRIDE} from '../yakushima-walk/world.js'
import {path,floor,limit} from '../yakushima-walk/trail.js'
test('the copper bark is its own shape and its flaking bark stays on the rooted sculpture',()=>{
 const b=fs.readFileSync(new URL('../yakushima-walk/flora/himeshara.ykh',import.meta.url))
 const part=decodeHimeshara(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength))
 const {vertices:v}=placeHimeshara(part,himesharaSites[0],groundY)
 let anchored=0,lo=100,hi=-100,peel=0
 for(let i=0;i<v.length;i+=STRIDE){
   const [x,y,z,,,,k]=v.subarray(i,i+7)
   if(y<groundY(x,z)-.09)anchored++
   if(y>floor(z)+.2&&y<floor(z)+2.18)assert.ok(Math.abs(x-path(z))>limit(z)+.19)
   if(k===71){peel++;lo=Math.min(lo,y);hi=Math.max(hi,y)}
 }
 assert.ok(b.length<270000&&anchored>120&&peel>1500&&hi-lo>6,JSON.stringify({anchored,peel,lo,hi}))
 assert.ok(himesharaNear(99)&&!himesharaNear(0))
})
