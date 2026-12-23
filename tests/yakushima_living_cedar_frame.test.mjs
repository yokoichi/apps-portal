import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {decodeLivingWood,livingSites,placeLivingWood} from '../yakushima-walk/living-wood.js'
import {groundY} from '../yakushima-walk/world.js'
import {path,limit} from '../yakushima-walk/trail.js'
test('the authored cedar trunk transports a continuous ring frame through each elbow and no UV freezes halfway up',()=>{
 const b=readFileSync(new URL('../yakushima-walk/flora/living-wood.ykg',import.meta.url))
 const meshes=decodeLivingWood(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength))
 assert(b.length<395000)
 for(const kind of [0,1]){
  const v=meshes[kind].vertices,dirs=[],uv=[]
  for(let row=0;row<28;row++){
   let c=[0,0,0]
   for(let j=0;j<21;j++)for(let k=0;k<3;k++)c[k]+=v[(row*21+j)*10+k]/21
   const q=c.map((x,k)=>v[row*21*10+k]-x),l=Math.hypot(...q);dirs.push(q.map(x=>x/l));uv.push(v[row*21*10+9])
  }
  for(let i=1;i<dirs.length;i++){
   const dot=dirs[i].reduce((s,x,k)=>s+x*dirs[i-1][k],0)
   assert(dot>Math.cos(Math.PI/4),{kind,row:i,dot})
  }
  assert.equal(new Set(uv.map(x=>Math.round(x*65535))).size,28)
  for(const site of livingSites.filter(s=>s.kind===kind)){
   const m=placeLivingWood(meshes,site,groundY)
   let buried=0
   for(let j=0;j<m.vertices.length;j+=10){
    const [x,y,z]=m.vertices.subarray(j,j+3)
    if(y<groundY(x,z)-.08)buried++
    if(y>groundY(x,z)+.3&&y<groundY(x,z)+2.25)assert(Math.abs(x-path(z))>limit(z)+.14)
   }
   assert(buried>50)
  }
 }
})
