import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {decodeDeadwood,deadwoodSites,bedDeadwood} from '../yakushima-walk/deadwood.js'
import {groundY} from '../yakushima-walk/world.js'
import {path,limit} from '../yakushima-walk/trail.js'
test('refined stump contains fine irregular fracture and does not change the other three deadwood meshes',()=>{
 const b=readFileSync(new URL('../yakushima-walk/hero/deadwood.ykd',import.meta.url))
 let i=8,hashes=[]
 for(let n=0;n<4;n++){
  const len=8+18*b.readUInt32LE(i)+2*b.readUInt32LE(i+4)
  hashes.push(createHash('sha256').update(b.subarray(i,i+len)).digest('hex'));i+=len
 }
 assert.equal(i,b.length)
 assert.notEqual(hashes[0],'07be4dffb80db3d8012f4ab61aef25df6a17dcee7769085151de2922d919eb5e')
 assert.deepEqual(hashes.slice(1),['a775c40c90f074a7b0d510433506851faa287def65cb34eb1319ba5538e3b02a','9cbcb233df295091b1fc542d828ecd208ddd2de853f1c5a7d0d67cb578ae1a9f','2ef159a95c85c13bfcb244b00ea5f5a90d3870f897d03c6026ede62ff37da5c9'])
 const meshes=decodeDeadwood(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength))
 assert(meshes[0].indices.length/3<3000)
 for(const site of deadwoodSites.filter(s=>s.kind===0)){
  const {vertices:v}=bedDeadwood(meshes,site,groundY)
  let rooted=0
  for(let j=0;j<v.length;j+=10){const [x,y,z]=v.subarray(j,j+3)
   if(y<groundY(x,z)-.05)rooted++
   if(y>groundY(x,z)+.24)assert(Math.abs(x-path(z))>limit(z)+.12)
  }
  assert(rooted>60)
 }
})
