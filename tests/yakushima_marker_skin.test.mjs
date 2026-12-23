import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {unpackYakusugi} from '../yakushima-walk/yakusugi-history.js'
const bytes=fs.readFileSync(new URL('../yakushima-walk/flora/yakusugi-history.ykz',import.meta.url))
test('the root arch and ancient cedar share one continuous side normal across map seams and exposed grain borders',async()=>{
 const mesh=await unpackYakusugi(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength))
 for(const {vertices:v} of mesh){
  const points=new Map()
  for(let i=0;i<v.length;i+=10){
   const [x,y,z,nx,ny,nz,k]=v.subarray(i,i+7)
   if(k!==44&&k!==64)continue
   const key=[x,y,z].map(a=>Math.round(a*1000)).join(',')
   const a=points.get(key)||[];a.push([nx,ny,nz]);points.set(key,a)
  }
  let n=0,bad=0,worst=1
  for(const a of points.values())for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++){
   const d=a[i].reduce((s,x,k)=>s+x*a[j][k],0)
   n++;if(d<.98)bad++;worst=Math.min(worst,d)
  }
  assert.ok(n>150&&bad/n<.03,JSON.stringify({n,bad,worst}))
 }
})
