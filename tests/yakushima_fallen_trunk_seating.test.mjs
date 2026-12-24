import test from 'node:test'
import assert from 'node:assert/strict'
import {groundY,wetBank,Mesh,chunk} from '../yakushima-walk/world.js'
import {path,limit} from '../yakushima-walk/trail.js'
import {seatVisibleTrunk} from '../yakushima-walk/fallen-trunk-seating.js'
const opts={groundY,path,limit,wetBank}
function maxGap(P,R,g=groundY){
 let max=-1e9;
 for(let j=0;j<P.length-1;j++)for(let i=0;i<=44;i++){
   const t=i/44,p=P[j].map((x,k)=>x+(P[j+1][k]-x)*t),r=R[j]+(R[j+1]-R[j])*t
   max=Math.max(max,p[1]-r-g(p[0],p[2]))
 }
 return max
}
test('Only a measured close dry side trunk gets localized support rings without changing original branch anchors',()=>{
 const z=330.1325243599713,d=-4.684641160769388,x=path(z)+d
 const P=[[x,1,z],[x+.28,1,z+1.25],[x+.4,1,z+3.4],[x+.5,1,z+5]],R=[.32,.29,.235,.18]
 const g=(a,b)=>.77-.31*Math.exp(-(((b-z-2.4)/.6)**2))
 const p=seatVisibleTrunk(P,R,{...opts,groundY:g,wetBank:()=>false})
 assert(p.points.length>P.length);assert(p.points.length<=24)
 assert(maxGap(p.points,p.radii,g)<maxGap(P,R,g)-.10)
 for(const knot of P)assert(p.points.some(q=>q.every((x,i)=>x===knot[i])))
 assert.strictEqual(seatVisibleTrunk(P,R,{...opts,groundY:g,wetBank:()=>true}).points,P)
 assert.strictEqual(seatVisibleTrunk(P,R,{...opts,groundY:()=>1,wetBank:()=>false}).points,P)
})
test('Actual fallen trunk changes are confined to the dry shoulder, with real mathematical ground gaps improved',()=>{
 // Capture only the original branch-bearing four-ring trunks. New
 // inserts preserve the two exact end rings and existing branch start.
 const base=Mesh.prototype.tube;let entries=[]
 Mesh.prototype.tube=function(P,R,k,...a){
  if(k===14&&R[0]===.32&&R.at(-1)===.18){
   const gap=maxGap(P,R)
   entries.push({P,R,gap,z:P[0][2],d:P[0][0]-path(P[0][2])})
  }
  return base.call(this,P,R,k,...a)
 }
 try{for(let i=0;i<=23;i++)chunk(i)}finally{Mesh.prototype.tube=base}
 assert.equal(entries.length,74)
 const changed=entries.filter(x=>x.P.length>4)
 assert(changed.length>=3&&changed.length<=12,changed.length)
 for(const a of changed){
  assert(Math.abs(a.d)<7.4)
  assert(a.gap<.13,a.gap)
  for(const p of a.P){
   const d=p[0]-path(p[2])
   assert(Math.abs(d)>limit(p[2])+.25)
   assert(!wetBank(d,p[2],.32))
  }
 }
})
