// Test the final mesh, not the nominal dimensions: if a support is
// accidentally built in front of a readable face, these rays hit it.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {chunk,SPAN,STRIDE} from '../yakushima-walk/world.js'
import {path,floor,limit} from '../yakushima-walk/trail.js'
import {buildRouteTile} from '../yakushima-walk/route-mesh.js'
import {decodeFlora} from '../yakushima-walk/flora-fit.js'
import {unpackNamedTrees} from '../yakushima-walk/named-trees.js'
const add=(a,b,t=1)=>a.map((x,i)=>x+b[i]*t)
const sub=(a,b)=>add(a,b,-1)
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0)
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit=a=>a.map(x=>x/Math.hypot(...a))
const hit=(o,D,[a,b,c],far=.31)=>{
 const e=sub(b,a),g=sub(c,a),p=cross(D,g),det=dot(e,p)
 if(Math.abs(det)<1e-8)return false
 const d=sub(o,a),u=dot(d,p)/det
 if(u<0||u>1)return false
 const q=cross(d,e),v=dot(D,q)/det
 if(v<0||v+u>1)return false
 const t=dot(g,q)/det
 return t>.001&&t<far
}
const source=readFileSync(new URL('../yakushima-walk/flora/named-yakusugi.ykz',import.meta.url))
const named=await unpackNamedTrees(source.buffer.slice(source.byteOffset,source.byteOffset+source.byteLength))
const cases=[[222,63,1],[356,67,1],[390,68,1],[416,65,1],[416,85,1],[416,16,2]]
for(const [z,kind,total] of cases)test('no physical panel or post in front of readable face '+kind,()=>{
 const {vertices:v,indices:f}=chunk(Math.floor(z/SPAN),null,null,named)
 const at=i=>Array.from(v.subarray(i*STRIDE,i*STRIDE+3))
 const faces=[]
 for(let i=0;i<v.length/STRIDE;i++){
   const j=i*STRIDE
   if(v[j+6]!==kind)continue
   const n=Array.from(v.subarray(j+3,j+6))
   if(kind===63&&!(n[0]<-.8&&n[2]<-.4)){i+=3;continue}
   const corners=[0,1,2,3].map(k=>at(i+k))
   // Front of all trail plaques faces the smaller-z approach. The
   // hut is rotated and its local outward front is negative x and z.
   const front=n[2]<0?n:n.map(x=>-x)
   faces.push({corners,front});i+=3
 }
 assert.equal(faces.length,total)
 const solids=[]
 for(let i=0;i<f.length;i+=3){
   const ids=Array.from(f.subarray(i,i+3)),k=v[ids[0]*STRIDE+6]
   if(k===kind||![3,22,60,61,81].includes(k))continue
   solids.push(ids.map(at))
 }
 let checked=0,blocked=0
 for(const {corners:[a,b,c,d],front} of faces){
   for(const u of [.16,.24,.32,.40,.50,.60,.68,.76,.84])
   for(const w of [.20,.38,.50,.62,.80]){
     const p=add(add(a,sub(b,a),u),sub(d,a),w)
     for(const side of [-.35,0,.35]){
       const right=unit(sub(b,a)),D=unit(add(front,right,side))
       // Rays start just on the face and travel toward the reader.
       if(solids.some(t=>hit(p,D,t)))blocked++
       checked++
     }
   }
 }
 assert.equal(blocked,0,`kind ${kind}: ${blocked}/${checked} label sightlines blocked by solid geometry`)
})

test('direction sign text stays readable from the walking lane, not under nearby canopy cards',()=>{
 const buf=readFileSync(new URL('../yakushima-walk/flora/understory.ylf',import.meta.url))
 const flora=decodeFlora(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength))
 const i=Math.floor(420/SPAN),{solid,sides}=buildRouteTile(i,flora)
 const v=solid.vertices,faces=[]
 for(let i=0;i<v.length/STRIDE;i++){
   if(v[i*STRIDE+6]!==16)continue
   faces.push([0,1,2,3].map(k=>Array.from(v.subarray((i+k)*STRIDE,(i+k)*STRIDE+3))));i+=3
 }
 assert.equal(faces.length,2)
 const triangles=[]
 for(const {vertices:v,indices:f} of sides)for(let i=0;i<f.length;i+=3){
   const ids=Array.from(f.subarray(i,i+3)),k=v[ids[0]*STRIDE+6]
   if(![6,13,25,40].includes(k))continue
   const pts=ids.map(j=>Array.from(v.subarray(j*STRIDE,j*STRIDE+3)))
   if(pts.every(p=>p[2]<416.6)||pts.every(p=>p[2]>420.2)||pts.every(p=>p[1]<floor(420)+.6)||pts.every(p=>p[1]>floor(420)+1.8))continue
   triangles.push(pts)
 }
 let blocked=0,total=0
 for(const z of [417.5,418.8,419.3])for(const offset of [-.48,0,.48]){
   assert(Math.abs(offset)<limit(z))
   const eye=[path(z)+offset,floor(z)+1.56,z]
   for(const [a,b,c,d] of faces)for(const u of [.16,.24,.32,.40,.50,.60,.68,.76,.84])for(const w of [.20,.38,.50,.62,.80]){
     const p=add(add(a,sub(b,a),u),sub(d,a),w)
     if(triangles.some(t=>hit(eye,sub(p,eye),t,.999)))blocked++
     total++
   }
 }
 assert.equal(blocked,0,`${blocked}/${total} directions obscured by the surrounding canopy`)
})
