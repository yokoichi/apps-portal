import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {ravineBoughSites,ravineBoughNear,decodeRavineBough,placeRavineBough} from '../yakushima-walk/ravine-bough.js'
import {path,limit} from '../yakushima-walk/trail.js'
import {groundY,wetBank} from '../yakushima-walk/world.js'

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
