import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {mossBoughSites,mossBoughNear,unpackMossBoughs,placeMossBough} from '../yakushima-walk/moss-bough.js'
import {groundY,STRIDE,wetBank} from '../yakushima-walk/world.js'
import {floor,limit,path} from '../yakushima-walk/trail.js'
const b=fs.readFileSync(new URL('../yakushima-walk/flora/moss-boughs.ykz',import.meta.url))
const buf=b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)
test('Blender cedar silhouettes have trunk roots, occlusion and individually curved foliage',async()=>{
 const mesh=await unpackMossBoughs(buf)
 assert.equal(mesh.length,2)
 assert.ok(b.length<790000)
 for(const parcel of mesh){
  let leaf=0,trunk=0,moss=0,dark=0
  for(let i=0;i<parcel.vertices.length;i+=STRIDE){
   const kind=parcel.vertices[i+6],lux=parcel.vertices[i+7]
   if(kind===54)leaf++
   if(kind===44){trunk++;if(lux<.69)dark++}
   if(kind===43)moss++
  }
  assert.ok(leaf>8800&&trunk>1550&&moss>760&&dark>35,{leaf,trunk,moss,dark})
 }
 assert.equal(mossBoughNear(0),false)
 assert.equal(mossBoughNear(552),false)
 const malformed=new Uint8Array(buf.slice(0))
 malformed[7]=254
 await assert.rejects(()=>unpackMossBoughs(malformed.buffer),/header/)
})
test('the eye can walk under the spanning boughs and the roots are buried',async()=>{
 const mesh=await unpackMossBoughs(buf)
 for(const site of mossBoughSites){
  assert.ok(!wetBank(site.d,site.z,.28))
  const {vertices:v}=placeMossBough(mesh,site,groundY)
  let roots=0,span=0,min=Infinity
  for(let i=0;i<v.length;i+=STRIDE){
    const [x,y,z]=v.subarray(i,i+3),h=y-floor(z),d=Math.abs(x-path(z))
    if(h>0&&d<limit(z)+.25){min=Math.min(min,h);span++}
    if(v[i+6]===44&&y<groundY(x,z)-.14)roots++
  }
  assert.ok(roots>65&&span>187&&min>2.49,{site,roots,span,min})
 }
})

test('cedar leaflets have distinct local tones and individually tapered growth ends',async()=>{
 for(const {vertices:v} of await unpackMossBoughs(buf)){
  const shades=new Set()
  let min=1,max=0,blades=0
  const all=[]
  for(let i=0;i<v.length;i+=STRIDE)if(v[i+6]===54)all.push(i)
  for(const a of all)shades.add(Math.round(v[a+7]*255))
  for(let i=0;i+7<all.length;i+=8){
   const [j,k]=all.slice(i+6,i+8)
   const edge=Math.hypot(v[j]-v[k],v[j+1]-v[k+1],v[j+2]-v[k+2])
   min=Math.min(min,edge);max=Math.max(max,edge);blades++
  }
  assert(shades.size>=16 && blades>1000)
  assert(max/min>=3 && max<.014)
 }
})

test('the remodeled branch binary carries a new URL for returning visitors',()=>{
 const loader=fs.readFileSync(new URL('../yakushima-walk/moss-bough.js',import.meta.url),'utf8')
 assert.match(loader,/moss-boughs\.ykz\?v=20261224\.1/)
})
