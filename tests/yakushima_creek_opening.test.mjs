import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {path,floor,limit} from '../yakushima-walk/trail.js'
import {Mesh,chunk,groundY,wetBank,random,STRIDE} from '../yakushima-walk/world.js'
import {bluffRings,bluffs} from '../yakushima-walk/entry-bank-bluffs.js'
import {packCreekGarden} from '../yakushima-walk/entry-creek-garden.js'
import {creekWoodSites,decodeCreekWood,placeCreekWood,creekWoodNear} from '../yakushima-walk/creek-wood.js'
import {rainMark} from '../yakushima-walk/entry-raincourse.js'
import {buildRouteTile} from '../yakushima-walk/route-mesh.js'

test('damp entry shelves have a continuous buried skirt on the dry river bank',()=>{
 for(const site of bluffs){
  const rings=bluffRings(site,{path,groundY,wetBank})
  assert.equal(rings.length,8)
  for(const [x,y,z] of rings.flat()){
   assert(x-path(z)<-8.03&&!wetBank(x-path(z),z,.27))
   assert(Number.isFinite(y))
  }
  for(const [x,y,z] of rings[0])assert(y<groundY(x,z)-.15)
 }
})
test('trailhead shrubs put all blades outside the walking lane with no startup assets',()=>{
 let leaf=0,root=0,tri=0
 for(const base of [0,24]){
  const m=new Mesh(33)
  packCreekGarden(m,base,24,{path,limit,groundY,wetBank,random})
  const {vertices:v,indices}=m.pack()
  tri+=indices.length/3
  for(let i=0;i<v.length;i+=STRIDE){
   const [x,y,z,,,,kind]=v.subarray(i,i+7)
   if(kind===54||kind===58){
    leaf++;assert(abs(x-path(z))>limit(z)+.379)
   }
   if(kind===51&&y<groundY(x,z)-.03)root++
  }
 }
 assert(leaf>1400&&root>30&&tri<26000,{leaf,root,tri})
})
const abs=Math.abs
test('authored cedar rests on both bankside ends and is not fetched during boot',()=>{
 const f=readFileSync(new URL('../yakushima-walk/flora/creek-wood.ykd',import.meta.url))
 const decoded=decodeCreekWood(f.buffer.slice(f.byteOffset,f.byteOffset+f.byteLength))
 assert(decoded.indices.length/3<7000&&f.length<126000)
 assert(!creekWoodNear(0)&&creekWoodNear(6.4)&&!creekWoodNear(38))
 const s=creekWoodSites[0],{vertices:v}=placeCreekWood(decoded,s,groundY)
 const bed=[0,0];let near=1e9
 for(let i=0;i<v.length;i+=STRIDE){
  const [x,y,z]=v.subarray(i,i+3)
  near=Math.min(near,x-path(z)-limit(z))
  if(y<groundY(x,z)-.037)bed[Number(z>s.z)]++
 }
 assert(near>.24&&bed[0]>100&&bed[1]>100,JSON.stringify({near,bed}))
 const corrupt=Uint8Array.from(f);corrupt[0]=0
 assert.throws(()=>decodeCreekWood(corrupt.buffer),/header/)
})
test('the visual rain feeder stays on the far bank and rejoins the exact creek level',()=>{
 const {solid:{vertices:v}}=buildRouteTile(0)
 let count=0,start=0,finish=0
 for(let i=0;i<v.length;i+=STRIDE){
  const [x,y,z,nx,ny,nz,kind,tag,,t]=v.subarray(i,i+STRIDE)
  if(kind!==24||abs(tag-rainMark)>.001)continue
  count++
  assert(x-path(z)<-6.75&&z>7.45&&z<12.51&&ny>=0)
  assert(Math.hypot(nx,ny,nz)>.97)
  if(t<.004){
    const water=floor(z)-1.08-.23*Math.sin(z*.36)+.07*Math.sin(z*1.6)
    assert(abs(y-water)<.04);finish++
  }else if(t>5.59)start++
 }
 assert(count>=1000&&start===13&&finish===13,{count,start,finish})
})
