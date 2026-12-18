import {test} from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {summitCanopy} from '../yakushima-walk/summit-canopy.js'
import {decodeRealSummit} from '../yakushima-walk/real-summit.js'

const dir=new URL('../yakushima-walk/',import.meta.url)
const read=p=>fs.readFileSync(new URL(p,dir))
test('the web canopy relief is a compact Blender bake, with a reproducible source',()=>{
  const data=read('terrain/summit-crowns.webp')
  assert(data.length<430_000)
  assert.equal(data.toString('ascii',0,4),'RIFF')
  assert.equal(data.toString('ascii',8,16),'WEBPVP8L')
  const shape=data.readUInt32LE(21)
  assert.equal((shape&16383)+1,576)
  assert.equal(((shape>>>14)&16383)+1,576)
  assert.match(read('source/bake_summit_crowns.py').toString(),/BVHTree\.FromPolygons/)
})
test('the 360-degree vista is driven by the original continuous DEM',()=>{
  const raw=read('terrain/okudake.ykd')
  const dem=decodeRealSummit(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength))
  assert.equal(dem.vertices.length,768*160*10)
  assert.equal(dem.indices.length,768*159*6)
  for(let j=0;j<160;j++){
    const a=10*(j*768)
    assert(Number.isFinite(dem.vertices[a+4]))
    if(j>0){
      const last=6*(768*j-1)
      assert.deepEqual([...dem.indices.slice(last,last+6)],[768*j-1,768*(j+1)-1,768*(j-1),768*(j-1),768*(j+1)-1,768*j])
    }
  }
  assert.equal(createHash('sha256').update(raw).digest('hex'),'7ca9df541dce71201ca114fbb5b2dc0ccda8c62e193e6e12a86291d21cb93c0a')
})

test('middle foothill crowns reach the next ridge, under 31k triangles in the single summit mesh',()=>{
  const raw=read('terrain/okudake.ykd')
  const dem=decodeRealSummit(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength))
  const mesh=summitCanopy(dem)
  assert(mesh.indices.length/3<=31000)
  const midRidge=[]
  for(let k=0;k<mesh.vertices.length;k+=10){
    const [x,y,z]=mesh.vertices.slice(k,k+3)
    const d=Math.hypot(x,z-552)
    assert(Number.isFinite(x+y+z))
    if(d>=155)midRidge.push(d)
  }
  assert(midRidge.length>4500)
  assert(Math.max(...midRidge)<296)
})
