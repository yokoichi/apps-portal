import {test} from 'node:test'
import assert from 'node:assert/strict'
import {arrivalGarden} from '../yakushima-walk/arrival-garden.js'
import {Mesh,SPAN,groundY,wetBank,random} from '../yakushima-walk/world.js'
import {path,limit} from '../yakushima-walk/trail.js'
test('the entrance shrubs are small, rooted and outside the boardwalk and bank',()=>{
 const m=new Mesh(1387);arrivalGarden(m,0,SPAN,{groundY,wetBank,random})
 const {vertices}=m.pack()
 let planted=0,shrubs=0
 for(let j=0;j<vertices.length;j+=10){
  const [x,y,z,,,,k]=vertices.subarray(j,j+7),d=x-path(z)
  assert(Math.abs(d)>limit(z)+.59)
  if(k!==5)shrubs++
  if(k===42&&y<groundY(x,z)-.05){assert(!wetBank(d,z,.1));planted++}
 }
 assert(planted>59)
 assert(shrubs>1400&&shrubs<1800)
})


test('rock-face ferns stay on both entrance tiles and do not occupy the channel',()=>{
 for(const base of [-SPAN,0]){
  const mesh=new Mesh(81)
  arrivalGarden(mesh,base,SPAN,{groundY,wetBank,random})
  const {vertices}=mesh.pack()
  let grounded=0,fern=0
  for(let i=0;i<vertices.length;i+=10){
   const [x,y,z,,,,kind]=vertices.subarray(i,i+7)
   if(kind!==5)continue
   fern++
   const d=x-path(z)
   assert(d<-8.5&&!wetBank(d,z,0))
   if(Math.abs(y-groundY(x,z))<.025)grounded++
  }
  assert(fern>300&&fern<1350&&grounded>fern*.11,[base,fern,grounded])
 }
 const outside=new Mesh(81)
 arrivalGarden(outside,SPAN,SPAN,{groundY,wetBank,random})
 assert.equal(outside.pack().indices.length,0)
})
