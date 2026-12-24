import test from 'node:test';import assert from 'node:assert/strict'
import {Mesh} from '../yakushima-walk/world.js'
import {floor,path} from '../yakushima-walk/trail.js'
import {plank} from '../yakushima-walk/board-grain.js'
import {boardTopForFastener,packDeckFastener} from '../yakushima-walk/deck-fastener.js'
test('Fastener washers and machined heads sit in the actual board surface, without a floating rock shape',()=>{
 for(const z of [-1,0,12,56,63.25,72.5,86.75,89]){
  const span=z>52,w=(span?1.46:1.83)+.0275,x=path(z),y=floor(z),d=w*.33
  const wobble=.008*Math.sin(z*19.4)+.004*Math.cos(z*27.6),bend=(floor(z+.13)-floor(z-.13))*.07+.006*Math.sin(z*8.2)
  const deck=new Mesh(772);plank(deck,{x,y:y+wobble,z,w,d:.224,shade:.9,bend,span})
  const top=boardTopForFastener(z,d,span,floor),{vertices:v,indices:f}=deck.pack()
  let actual=-Infinity
  for(let k=0;k<f.length;k+=3){
   const a=f[k]*10,b=f[k+1]*10,c=f[k+2]*10
   if(v[a+6]!==29||v[a+4]<.90)continue
   const ux=v[b]-v[a],uz=v[b+2]-v[a+2],vx=v[c]-v[a],vz=v[c+2]-v[a+2],det=ux*vz-uz*vx
   if(Math.abs(det)<1e-9)continue
   const commonX=x+d-v[a],commonZ=z-v[a+2],s=(commonX*vz-commonZ*vx)/det,t=(ux*commonZ-uz*commonX)/det
   if(s>=0&&t>=0&&s+t<=1)actual=Math.max(actual,v[a+1]+s*(v[b+1]-v[a+1])+t*(v[c+1]-v[a+1]))
  }
  assert(Math.abs(top-actual)<.0027,{z,top,actual})
  const m=new Mesh(882);packDeckFastener(m,[x+d,top,z],.028,span,.67)
  const {vertices:q,indices:ix}=m.pack();let low=Infinity,high=-Infinity
  for(let i=0;i<q.length;i+=10){
   low=Math.min(low,q[i+1]);high=Math.max(high,q[i+1])
   assert([22,59].includes(q[i+6]));assert(Math.hypot(q[i]-(x+d),q[i+2]-z)<.032)
   assert(Math.abs(Math.hypot(...q.subarray(i+3,i+6))-1)<.0001)
  }
  assert(low<actual-.004&&high>actual+.003&&high<actual+.018)
  assert(ix.length/3>=28&&ix.length/3<=120)
  for(let j=0;j<ix.length;j+=3){
   const a=ix[j]*10,b=ix[j+1]*10,c=ix[j+2]*10,e=[0,1,2].map(k=>q[b+k]-q[a+k]),f=[0,1,2].map(k=>q[c+k]-q[a+k])
   const n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]]
   assert(n.reduce((d,x,k)=>d+x*q[a+3+k],0)>0,'outward physical face')
  }
 }
})
