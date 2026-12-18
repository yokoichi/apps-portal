import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {unpackYakusugi,placeYakusugi,yakusugiNear} from '../yakushima-walk/yakusugi-history.js'
import {chunk,groundY,STRIDE} from '../yakushima-walk/world.js'
import {floor,path,limit} from '../yakushima-walk/trail.js'
const b=fs.readFileSync(new URL('../yakushima-walk/flora/yakusugi-history.ykz',import.meta.url))
const raw=b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)
test('distinct giant cedar works contain real moss, heartwood cuts and attached root volume',async()=>{
 const mesh=await unpackYakusugi(raw)
 assert.equal(mesh.length,2)
 assert.ok(b.length<630000)
 for(const m of mesh){
  const count=new Map()
  for(let i=0;i<m.vertices.length;i+=STRIDE){
   const mat=m.vertices[i+6]
   count.set(mat,(count.get(mat)||0)+1)
  }
  for(const k of [43,44,54,64])assert.ok(count.get(k)>140,{k,count})
 }
})
test('landmark geometry leaves the complete walkable root opening and an intact source fallback',async()=>{
 const mesh=await unpackYakusugi(raw)
 for(let i=0;i<2;i++){
  const {vertices:v}=placeYakusugi(mesh,i,groundY)
  let grounded=0,overhang=0,min=Infinity
  for(let k=0;k<v.length;k+=STRIDE){
    const [x,y,z]=v.subarray(k,k+3),h=y-floor(z),d=Math.abs(x-path(z))
    if(h>.32&&d<limit(z)+.135){overhang++;min=Math.min(min,h)}
    if(v[k+6]===44&&y<groundY(x,z)-.14)grounded++
  }
  assert.ok(grounded>=54&&overhang>100&&min>2.19,JSON.stringify({i,grounded,overhang,min}))
 }
 assert.ok(chunk(6).vertices.length>0&&chunk(10).vertices.length>0)
 assert.equal(yakusugiNear(0),false)
})
