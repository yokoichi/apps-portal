import {test} from 'node:test'
import assert from 'node:assert/strict'
import {arrivalGarden} from '../yakushima-walk/arrival-garden.js'
import {Mesh,SPAN,groundY,wetBank,random} from '../yakushima-walk/world.js'
import {path,limit} from '../yakushima-walk/trail.js'
test('the entrance shrubs are small, rooted and outside the boardwalk and bank',()=>{
 const m=new Mesh(1387);arrivalGarden(m,0,SPAN,{groundY,wetBank,random})
 const {vertices}=m.pack()
 assert(vertices.length>14000&&vertices.length<18000)
 let planted=0
 for(let j=0;j<vertices.length;j+=10){
  const [x,y,z,,,,k]=vertices.subarray(j,j+7),d=x-path(z)
  assert(Math.abs(d)>limit(z)+.59)
  if(k===42&&y<groundY(x,z)-.05){assert(!wetBank(d,z,.1));planted++}
 }
 assert(planted>59)
})
