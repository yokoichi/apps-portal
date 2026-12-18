import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {canopyBankSites,canopyBankNear,placeCanopyBank} from '../yakushima-walk/canopy-bank.js'
import {decodeMidstory} from '../yakushima-walk/midstory.js'
import {path,limit} from '../yakushima-walk/trail.js'
import {groundY,wetBank} from '../yakushima-walk/world.js'
test('the layered broadleaf canopy is placed on dry banks, sparse along the path and not at the summit',async()=>{
 assert(!canopyBankNear(0)&&!canopyBankNear(552))
 const raw=await readFile(new URL('../yakushima-walk/flora/bank-canopy.ykm',import.meta.url))
 assert(raw.byteLength<220000)
 const data=decodeMidstory(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength))
 assert(canopyBankSites.length>=15)
 for(const site of canopyBankSites){
   const {indices,vertices:v}=placeCanopyBank(data,site,groundY)
   let attached=0,raised=0
   for(let i=0;i<v.length;i+=10){
     const x=v[i],y=v[i+1],z=v[i+2],kind=v[i+6],d=x-path(z),g=groundY(x,z)
     assert(Math.abs(d)>limit(z)+1.27)
     if(kind===42&&y<g-.09&&Math.hypot(x-site.d-path(site.z),z-site.z)<1.65){
       attached++;assert(!wetBank(d,z,.32))
     }
     if(y>g+1.25&&kind===54)raised++
   }
   assert(attached>9&&raised>400&&indices.length<14200)
 }
})
