import test from 'node:test'
import assert from 'node:assert/strict'
import {climbMossMatSite,packClimbMossMat} from '../yakushima-walk/climb-moss-mat.js'
import {Mesh,groundY} from '../yakushima-walk/world.js'
import {path,limit} from '../yakushima-walk/trail.js'
test('late climb moss grows as a draped cushion on the actual slope, not a detached angular lump',()=>{
 const z=510,x=path(z)+3.5,rx=.18,ry=.15,rz=.23
 assert(climbMossMatSite(z,3.5,rx));assert(!climbMossMatSite(135,3.5,rx));assert(!climbMossMatSite(z,.7,rx))
 const m=new Mesh(41),crown=packClimbMossMat(m,[x,groundY(x,z),z],rx,ry,rz,.82,.83,groundY)
 assert(crown>groundY(x,z)+.04&&crown<groundY(x,z)+ry)
 for(let i=0;i<m.n*10;i+=10){
  const [X,y,Z,,,,k,,,r]=m.v.subarray(i,i+10),g=groundY(X,Z)
  assert(k===18&&y<g+ry*.8&&y>g-.06)
  if(r===0)assert(y<g-.009)
 }
 for(let j=0;j<m.m;j+=3){
  const a=[m.f[j],m.f[j+1],m.f[j+2]].map(i=>m.v.subarray(i*10,i*10+3))
  const x=a.reduce((s,v)=>s+v[0]/3,0),y=a.reduce((s,v)=>s+v[1]/3,0),z=a.reduce((s,v)=>s+v[2]/3,0)
  const u=a[1].map((v,i)=>v-a[0][i]),v=a[2].map((v,i)=>v-a[0][i])
  assert(u[2]*v[0]-u[0]*v[2]>0)
  assert(y-groundY(x,z)<ry*.8+.025)
 }
 assert(m.m/3===70)
})
