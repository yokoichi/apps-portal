import test from 'node:test'
import assert from 'node:assert/strict'
import {packEntryBankPlants,entryBankSites} from '../yakushima-walk/entry-creek-garden.js'
import {Mesh,groundY,wetBank,STRIDE} from '../yakushima-walk/world.js'
import {path,floor,limit} from '../yakushima-walk/trail.js'
test('the entrance foliage is visibly above the bank but physically out of the walk and river',()=>{
 const m=new Mesh(4)
 packEntryBankPlants(m,0,24,{path,groundY,wetBank,limit})
 const {vertices:v,indices}=m.pack()
 assert(v.length>10000&&indices.length/3<4400)
 let leaves=0,roots=0,front=0
 for(let i=0;i<v.length;i+=STRIDE){
  const [x,y,z,nx,ny,nz,k]=v.subarray(i,i+7)
  const d=x-path(z)
  assert(z>0&&z<20&&d>1.0)
  assert(!wetBank(d,z,.07))
  assert(d>limit(z)+.54)
  assert(Math.abs(Math.hypot(nx,ny,nz)-1)<.001)
  if(k===54||k===58){
   assert(y>groundY(x,z)-.08)
   if(y>floor(z)+.66)front++
   leaves++
  }else if(y<groundY(x,z)-.082)roots++
 }
 assert(leaves>1000&&roots>=entryBankSites.length*7&&front>300)
 const tooFar=new Mesh(4)
 packEntryBankPlants(tooFar,24,24,{path,groundY,wetBank,limit})
 assert.equal(tooFar.m,0)
})
