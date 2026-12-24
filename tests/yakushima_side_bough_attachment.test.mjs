import test from 'node:test';import assert from 'node:assert/strict'
import {Mesh} from '../yakushima-walk/world.js?v=20261224.2'
import {buildRouteTile} from '../yakushima-walk/route-mesh.js'
const distance=(p,a,b,r0,r1)=>{
 const d=b.map((v,i)=>v-a[i]),q=p.map((v,i)=>v-a[i])
 const t=Math.max(0,Math.min(1,q.reduce((v,x,i)=>v+x*d[i],0)/Math.max(1e-10,d.reduce((v,x)=>v+x*x,0))))
 return Math.hypot(...q.map((v,i)=>v-t*d[i]))-(r0+(r1-r0)*t)
}
test('the actually rendered side-canopy cards always begin on connected stem or bough geometry',()=>{
 const wood=new WeakMap(),oldTube=Mesh.prototype.tube,oldSpray=Mesh.prototype.spray,detached=[]
 let checked=0
 Mesh.prototype.tube=function(P,R,k,...rest){
  const out=oldTube.call(this,P,R,k,...rest)
  if(this.deferCanopy&&[2,14,31,44,51].includes(k)){
   const a=wood.get(this)||[]
   for(let j=0;j+1<P.length;j++)a.push([P[j],P[j+1],R[j],R[j+1]])
   wood.set(this,a)
  }
  return out
 }
 Mesh.prototype.spray=function(p,a,L,W,r,k,...rest){
  if(this.deferCanopy&&[6,25,40].includes(k)){
   const parts=wood.get(this)||[]
   if(parts.length){checked++;let d=Infinity;for(const [a,b,A,B] of parts)d=Math.min(d,distance(p,a,b,A,B));if(d>.10)detached.push({p,d,k})}
  }
  return oldSpray.call(this,p,a,L,W,r,k,...rest)
 }
 try{for(let i=1;i<=22;i++)buildRouteTile(i)}finally{Mesh.prototype.spray=oldSpray;Mesh.prototype.tube=oldTube}
 assert(checked>9000,checked)
 assert.equal(detached.length,0,JSON.stringify(detached.slice(0,10)))
})
