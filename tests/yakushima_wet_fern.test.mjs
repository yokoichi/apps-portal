import assert from 'node:assert/strict'
import {test} from 'node:test'
import {readFileSync} from 'node:fs'
import {path,limit} from '../yakushima-walk/trail.js'
import {groundY} from '../yakushima-walk/world.js'
const load=()=>import('../yakushima-walk/wet-fern.js')
const bytes=()=>{const a=readFileSync(new URL('../yakushima-walk/flora/wet-fern.ykd',import.meta.url));return a.buffer.slice(a.byteOffset,a.byteOffset+a.byteLength)}

test('a compact fern has real curved foliage, petioles and the supporting damp rock',async()=>{
 const {decodeWetFern,wetFernSites,wetFernNear}=await load()
 const data=bytes(),mesh=decodeWetFern(data)
 assert(data.byteLength<250000)
 assert(mesh.indices.length/3>2800&&mesh.indices.length/3<12300)
 const materials=new Set()
 for(let i=0;i<mesh.vertices.length;i+=10)materials.add(mesh.vertices[i+6])
 for(const kind of [41,43,51,58])assert(materials.has(kind),kind)
 assert(!wetFernNear(0))
 assert(wetFernNear(wetFernSites[0].z))
 assert(!wetFernNear(552))
})

test('both plantings are beside the trail and their bases meet the soil',async()=>{
 const {decodeWetFern,wetFernSites,placeWetFern}=await load()
 const mesh=decodeWetFern(bytes())
 for(const site of wetFernSites){
  const bed=placeWetFern(mesh,site,groundY)
  let attached=0
  for(let i=0;i<bed.vertices.length;i+=10){
   const [x,y,z,,,,kind]=bed.vertices.subarray(i,i+7)
   if(kind===41||kind===43||kind===51){
    assert(Math.abs(x-path(z))>limit(z)+.12,[site,x,z,kind])
    if(Math.abs(y-groundY(x,z))<.095)attached++
   }
  }
  assert(attached>25,[site,attached])
 }
})

test('reject truncated and malformed optional geometry',async()=>{
 const {decodeWetFern}=await load()
 const data=bytes()
 assert.throws(()=>decodeWetFern(data.slice(0,63)))
 const broken=data.slice(0);new DataView(broken).setUint32(8,500000,true)
 assert.throws(()=>decodeWetFern(broken))
})
