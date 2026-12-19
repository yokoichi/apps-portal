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

test('crowns remain seated in the actual triangle across both visible shoulders',()=>{
  const raw=read('terrain/okudake.ykd')
  const dem=decodeRealSummit(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength))
  const {vertices:a,indices:f}=dem, {vertices:plants}=summitCanopy(dem)
  const cols=768,rows=160,stride=10
  const ranges=Array.from({length:rows},(_,i)=>Math.hypot(a[i*cols*stride],a[i*cols*stride+2]-552))
  const azimuth=Array.from({length:cols},(_,i)=>{
    const q=(20*cols+i)*stride
    return Math.atan2(a[q],a[q+2]-552)
  })
  function groundAt(x,z,radians,distance){
    let left=0,right=cols-1,i=0,j=rows-1
    while(right-left>1){const m=(left+right)>>1;if(azimuth[m]<=radians)left=m;else right=m}
    while(j-i>1){const m=(i+j)>>1;if(ranges[m]<=distance)i=m;else j=m}
    for(let row=i-1;row<=i+1;row++)for(let k=0;k<2;k++){
      const pos=(row*cols+left)*6+k*3
      const [p,q,w]=f.slice(pos,pos+3).map(index=>index*stride)
      const ux=a[q]-a[p],uz=a[q+2]-a[p+2],vx=a[w]-a[p],vz=a[w+2]-a[p+2]
      const tx=x-a[p],tz=z-a[p+2],det=ux*vz-uz*vx
      const r=(tx*vz-tz*vx)/det,s=(ux*tz-uz*tx)/det
      if(r>=-.0004&&s>=-.0004&&r+s<=1.0004)
        return a[p+1]*(1-r-s)+a[q+1]*r+a[w+1]*s
    }
    throw Error('No rendered ground below the crown')
  }
  let rims=0,leftShoulder=0,rightShoulder=0,nearLeft=0,nearRight=0
  for(let i=0;i<plants.length;i+=stride){
    const [x,y,z]=plants.subarray(i,i+3)
    const angle=Math.atan2(x,z-552),d=Math.hypot(x,z-552)
    if(plants[i+8]===1&&d<45){
      // New low crowns must fill both sides below the summit optic
      // while leaving the traversable strip/silhouette alone.
      assert.ok(d>24&&z>571&&y<54)
      if(x<-5)nearLeft++
      if(x>5)nearRight++
    }
    if(plants[i+8]!==0)continue
    const lift=y-groundAt(x,z,angle,d)
    assert(lift<-.079&&lift>-.121,[i,lift])
    if(d>105&&d<268&&angle>.83)rightShoulder++
    if(d>105&&d<268&&angle<-.83)leftShoulder++
    rims++
  }
  assert(rims>13_000)
  assert(leftShoulder>200&&rightShoulder>260,[leftShoulder,rightShoulder])
})

test('nearest Anbo crowns have rounded shoulders while the vista budget and broad coverage hold',()=>{
  const raw=read('terrain/okudake.ykd')
  const dem=decodeRealSummit(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength))
  const {vertices:v,indices}=summitCanopy(dem)
  let domes=0,rounded=0,rims=0
  for(let i=0;i<v.length;i+=10){
    if(Math.hypot(v[i],v[i+2]-552)>=45)continue
    if(v[i+8]===1)domes++
    if(v[i+8]>.35&&v[i+8]<.91)rounded++
    if(v[i+8]===0)rims++
  }
  assert.ok(domes>470&&rims>3090,{domes,rims})
  assert.ok(rounded>850,{rounded})
  assert.ok(indices.length/3<=30800)
})
