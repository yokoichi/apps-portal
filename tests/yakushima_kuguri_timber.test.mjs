import test from 'node:test'
import assert from 'node:assert/strict'
import {Mesh,groundY,STRIDE} from '../yakushima-walk/world.js'
import {path,floor,limit} from '../yakushima-walk/trail.js'
import {protectsCedarFooting,packKuguriTimbers,timberStations} from '../yakushima-walk/kuguri-timber.js'

test('only the short protective timber detail under Kuguri grows out of the old track',()=>{
 const m=new Mesh(13)
 packKuguriTimbers(m,144,24,{path,floor,groundY})
 const {vertices:v,indices:f}=m.pack()
 assert(f.length>2000&&f.length<8000,f.length)
 assert.equal(timberStations.length,18)
 let top=0,ground=0,shade=new Set
 for(let i=0;i<v.length;i+=STRIDE){
  const [x,y,z,nx,ny,nz,k,l]=v.subarray(i,i+STRIDE)
  assert(Number.isFinite(x+y+z+nx+ny+nz))
  assert(z>157&&z<165)
  assert(Math.abs(x-path(z))<limit(z)+(k===29?.72:1.31))
  if(k===29){
   assert(y-floor(z)<.194)
   top++;shade.add(Math.floor(l*100))
  }
  if(y<groundY(x,z)-.011)ground++
 }
 assert(top>280&&ground>200&&shade.size>5)
 assert(protectsCedarFooting(161)&&!protectsCedarFooting(155.4)&&!protectsCedarFooting(164.5))
})
