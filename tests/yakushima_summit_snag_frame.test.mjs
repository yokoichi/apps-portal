import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {decodeSnag} from '../yakushima-walk/taikoiwa-snag.js'
const b=fs.readFileSync(new URL('../yakushima-walk/flora/taikoiwa-snag.ykd',import.meta.url))
test('the original weathered trunk has continuous transported cross sections at its bends, never a half-turn jump',()=>{
 const {vertices:v}=decodeSnag(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength))
 const sides=24,rows=24,axis=[]
 for(let j=0;j<rows;j++){
  const mid=[0,0,0]
  for(let i=0;i<sides;i++)for(let k=0;k<3;k++)mid[k]+=v[(j*sides+i)*10+k]/sides
  const r=mid.map((x,k)=>v[j*sides*10+k]-x),n=Math.hypot(...r)
  axis.push(r.map(x=>x/n))
 }
 const turns=axis.slice(1).map((a,i)=>Math.acos(Math.min(1,Math.max(-1,a.reduce((s,x,k)=>s+x*axis[i][k],0))))*180/Math.PI)
 assert.ok(Math.max(...turns)<46,JSON.stringify(turns))
 assert(v[0+6]===37)
})
