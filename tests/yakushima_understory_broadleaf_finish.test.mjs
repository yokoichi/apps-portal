import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFile} from 'node:fs/promises'
import {unpackUnderstory} from '../yakushima-walk/understory.js'
test('broadleaf revision increases real folded laminae, preserving both fern groups exactly',async()=>{
 const bytes=await readFile(new URL('../yakushima-walk/flora/understory.yku',import.meta.url))
 let off=8
 const hashes=[]
 for(let i=0;i<3;i++){
   const n=bytes.readUInt32LE(off),m=bytes.readUInt32LE(off+4),end=off+8+n*18+m*2
   hashes.push(createHash('sha256').update(bytes.subarray(off,end)).digest('hex'));off=end
 }
 const pack=unpackUnderstory(Uint8Array.from(bytes).buffer),broad=pack[1]
 assert.equal(hashes[0],'53b37194c4ca4c6df6073000f1595f3e8b8e5c0389a2a2f675d1fb4f479a9b57')
 assert.equal(hashes[2],'40778cfb4f9607d9edd5b95d79722eaf6272bb7260913e0ae5df8108773ce5bb')
 assert.ok(broad.indices.length/3>2100&&broad.indices.length/3<3400)
 let leaves=0,petioles=0,unique=new Set()
 for(let i=0;i<broad.vertices.length;i+=10){
   const [x,y,z,nx,ny,nz,k,light,u,v]=broad.vertices.subarray(i,i+10)
   if(k===54){leaves++;unique.add(light);assert.ok(Math.abs(x)<1.23&&Math.abs(z)<1.23)}
   if(k===51)petioles++
   assert.ok(Math.abs(Math.hypot(nx,ny,nz)-1)<.001)
 }
 assert.ok(leaves>1300&&petioles>400&&unique.size>=28)
})
