import test from 'node:test'
import assert from 'node:assert/strict'
import {Mesh,groundY,STRIDE,SPAN,wetBank} from '../yakushima-walk/world.js'
import {path,floor} from '../yakushima-walk/trail.js'
import {stoneWalk,kusugawaSegment} from '../yakushima-walk/kusugawa-stonework.js'
test('old granite lead-in is local to Kusugawa, broken into clusters and bedded',()=>{
 const vertices=[]
 for(let i=2;i<9;i++){
  const m=new Mesh(11+i)
  stoneWalk(m,i*SPAN,SPAN,{path,floor,groundY,wetBank})
  const a=m.pack()
  assert.equal(a.indices.length>0,i>=3&&i<=4)
  assert(a.indices.length<32000)
  for(let p=0;p<a.vertices.length;p+=STRIDE){
   const [x,y,z,nx,ny,nz,kind]=a.vertices.subarray(p,p+7)
   assert(z>91&&z<118)
   assert([1,72].includes(kind))
   assert(Math.abs(Math.hypot(nx,ny,nz)-1)<1e-5)
   const d=x-path(z),lift=y-groundY(x,z)
   if(Math.abs(d)<.7)assert(y-floor(z)<.208,JSON.stringify({z,d,lift,y}))
   if(y>groundY(x,z)+.05)assert(!wetBank(d,z,-.16))
   vertices.push({z,d,lift,ny})
  }
 }
 assert(vertices.some(v=>v.lift<-.12&&v.ny<.1))
 assert(vertices.filter(v=>v.lift>.035&&v.ny>.85&&Math.abs(v.d)<.70).length>400)
 assert(vertices.some(v=>Math.abs(v.d)>1.1&&v.lift>.16))
 assert.equal(kusugawaSegment(511),false)
 assert.equal(kusugawaSegment(134),false)
})
