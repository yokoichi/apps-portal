import test from 'node:test'
import assert from 'node:assert/strict'
import {Mesh,chunk} from '../yakushima-walk/world.js'
import {nearBranchOrigin} from '../yakushima-walk/cedar-branch-joints.js'
import {readFileSync} from 'node:fs'
import {decodeFlora} from '../yakushima-walk/flora-fit.js'
import {unpackYakusugi} from '../yakushima-walk/yakusugi-history.js'
import {unpackNamedTrees} from '../yakushima-walk/named-trees.js'
const read=f=>{const b=readFileSync(new URL('../yakushima-walk/'+f,import.meta.url));return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)}

test('Actual indexed cedar surfaces enclose every visible branch center in twelve horizontal directions',async()=>{
const flora=decodeFlora(read('flora/understory.ylf')),famous=await unpackYakusugi(read('flora/yakusugi-history.ykz')),named=await unpackNamedTrees(read('flora/named-yakusugi.ykz'))
let pending=null,trunk=null,entries=[]
const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
function contact(m,start,end,origin){
 const v=m.v,f=m.f,ys=origin[1],tri=[]
 for(let k=start;k<end;k+=3){
  const a=f[k]*10,b=f[k+1]*10,c=f[k+2]*10
  if(Math.min(v[a+1],v[b+1],v[c+1])>ys||Math.max(v[a+1],v[b+1],v[c+1])<ys)continue
  let A=[v[a],v[a+1],v[a+2]],B=[v[b],v[b+1],v[b+2]],C=[v[c],v[c+1],v[c+2]];tri.push([A,sub(B,A),sub(C,A)])
 }
 let rays=0
 for(let j=0;j<12;j++){
  const q=(j+.23)*Math.PI/6,D=[Math.cos(q),0,Math.sin(q)];let hit=0
  for(const [A,E,G] of tri){
   const H=cross(D,G),det=dot(E,H);if(Math.abs(det)<1e-10)continue
   const Q=sub(origin,A),a=dot(Q,H)/det;if(a<0||a>1)continue
   const O=cross(Q,E),b=dot(D,O)/det;if(b<0||a+b>1)continue
   const distance=dot(G,O)/det;if(distance>1e-6)hit++
  }
  if(hit%2===1)rays++
 }
 return rays
}
const orig=Mesh.prototype.tube
Mesh.prototype.tube=function(P,R,k,...rest){
 if(k===2&&rest[4]===true&&P.length>=7){
  const before=this.m,o=orig.call(this,P,R,k,...rest);trunk={mesh:this,start:before,end:this.m};return o
 }
 if(k===14&&P.length===3&&R.at(-1)===.027&&pending&&trunk&&trunk.mesh===this){
   const {z,d,r,old}=pending
   if(z>18&&z<537&&Math.abs(d)<13){
    const rays=contact(this,trunk.start,trunk.end,P[0]),key=[z,d,old[1]].map(x=>x.toFixed(6)).join(':')
    entries.push({key,rays,z,d,start:P[0]})
   }
   pending=null
 }
 return orig.call(this,P,R,k,...rest)
}
const cb=(axis,old,near,z,d,r)=>{pending={z,d,r,old};return nearBranchOrigin(axis,old,near,z,d,r)}
try{for(let i=0;i<=23;i++)chunk(i,flora,famous,named,cb)}finally{Mesh.prototype.tube=orig}

assert(entries.length>4400)
const outside=entries.filter(x=>x.rays!==12)
assert.equal(outside.length,0,JSON.stringify(outside.slice(0,4)))
})
