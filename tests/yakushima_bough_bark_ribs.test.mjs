import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {inflateSync} from 'node:zlib'
import {unpackMossBoughs} from '../yakushima-walk/moss-bough.js'
const b=readFileSync(new URL('../yakushima-walk/flora/moss-boughs.ykz',import.meta.url))
test('raised cedar bark strips are added without modifying the original bough and foliage binary',async()=>{
 const old=[[21948,75132,'c5f94256372307e32d9a73c36aba0c7fbce44cd51327ffe531283cae8e7e1e53'],[21874,74682,'95f3ed915dd974bcd8aefd2ea8094083b13820591389f6f3d9c2276d22995b3b']]
 const raw=inflateSync(b.subarray(8)),pack=await unpackMossBoughs(Uint8Array.from(b).buffer)
 let pos=8
 for(let k=0;k<2;k++){
  const nv=raw.readUInt32LE(pos),ni=raw.readUInt32LE(pos+4),[n,m,hash]=old[k],v=pos+8,f=v+nv*18
  assert.ok(nv>n+240&&nv<n+900&&ni>m)
  assert.equal(createHash('sha256').update(raw.subarray(v,v+n*18)).update(raw.subarray(f,f+m*2)).digest('hex'),hash)
  for(let i=n;i<nv;i++)assert.equal(pack[k].vertices[i*10+6],44)
  for(let i=m;i<ni;i++)assert.ok(raw.readUInt16LE(f+2*i)>=n)
  pos=f+ni*2
 }
 assert.ok(b.length<790000)
})
