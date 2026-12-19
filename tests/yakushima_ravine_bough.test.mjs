import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {ravineBoughSites,ravineBoughNear,decodeRavineBough,placeRavineBough} from '../yakushima-walk/ravine-bough.js'
import {path,limit} from '../yakushima-walk/trail.js'
import {groundY,wetBank,chunk,SPAN,STRIDE} from '../yakushima-walk/world.js'

test('Satsuki bough is local, rooted in dry rock and clear of the bridge corridor',()=>{
 assert(!ravineBoughNear(0)&&ravineBoughNear(83)&&!ravineBoughNear(133))
 const bytes=readFileSync(new URL('../yakushima-walk/flora/ravine-bough.ykd',import.meta.url))
 const a=decodeRavineBough(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength))
 assert(a.indices.length/3<=11250)
 for(const site of ravineBoughSites){
  const b=placeRavineBough(a,site,groundY),V=b.vertices
  let below=0,large=0,nearest=40
  for(let i=0;i<V.length;i+=10){
   const [x,y,z,nx,ny,nz]=V.subarray(i,i+6),d=x-path(z)
   nearest=Math.min(nearest,Math.abs(d)-limit(z))
   assert(Math.abs(d)>limit(z)+1.60)
   assert(Math.abs(Math.hypot(nx,ny,nz)-1)<.0001)
   if(y<groundY(x,z)-.21){assert(!wetBank(d,z,.16));below++}
   if(y>groundY(x,z)+2.8)large++
  }
  assert(nearest>1.6)
  assert(below>=90)
  // Blender emits the trunk and its seven roots before the crown. Each
  // separate root must reach below the actual sloping ground.
  for(const [start,count] of [[0,325],...Array.from({length:7},(_,i)=>[325+44*i,44])]){
   let bed=0,visible=0
   for(let i=start*10;i<(start+count)*10;i+=10){
    const [x,y,z]=V.subarray(i,i+3),gap=y-groundY(x,z)
    if(gap<-.30)bed++
    if(gap>.15)visible++
   }
   assert(bed>=8&&visible>=5)
  }
  assert(large>200)
  assert.deepEqual(a.indices,b.indices)
 }
})

test('the added branch cannot intersect the existing river triangles',()=>{
 const bytes=readFileSync(new URL('../yakushima-walk/flora/ravine-bough.ykd',import.meta.url))
 const mesh=decodeRavineBough(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength))
 function box(v,a,b,c){
  return Array.from({length:3},(_,i)=>[Math.min(v[a+i],v[b+i],v[c+i]),Math.max(v[a+i],v[b+i],v[c+i])])
 }
 const overlaps=(a,b)=>[0,1,2].every(k=>a[k][0]<=b[k][1]&&b[k][0]<=a[k][1])
 for(const site of ravineBoughSites){
  const {vertices,indices}=placeRavineBough(mesh,site,groundY),triangles=[]
  for(let i=0;i<indices.length;i+=3)
   triangles.push(box(vertices,indices[i]*STRIDE,indices[i+1]*STRIDE,indices[i+2]*STRIDE))
  const extent=Array.from({length:3},(_,n)=>[Math.min(...triangles.map(a=>a[n][0])),Math.max(...triangles.map(a=>a[n][1]))])
  for(let tile=Math.floor(extent[2][0]/SPAN)-1;tile<=Math.floor(extent[2][1]/SPAN)+1;tile++){
   const {vertices:v,indices:f}=chunk(tile)
   for(let i=0;i<f.length;i+=3){
    const a=f[i]*STRIDE,b=f[i+1]*STRIDE,c=f[i+2]*STRIDE
    if(![4,24,27,75].includes(v[a+6]))continue
    const water=box(v,a,b,c)
    if(overlaps(extent,water))assert(!triangles.some(t=>overlaps(t,water)))
   }
  }
 }
})
