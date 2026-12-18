import test from 'node:test'
import assert from 'node:assert/strict'
import {treadAmount,treadOffset,treadRoots} from '../yakushima-walk/forest-tread.js'
import {Mesh,SPAN,STRIDE,groundY,random,wetBank} from '../yakushima-walk/world.js'
import {path,floor} from '../yakushima-walk/trail.js'
test('roots and leaf edges vary in the forest but neither raise the walking line nor enter the ford or high scramble',()=>{
 assert.deepEqual([0,71,134,510,552].map(treadAmount),[0,0,0,0,0])
 assert(treadAmount(283)>.75)
 let roots=0
 for(let i=3;i<23;i++){
  const m=new Mesh(331)
  roots+=treadRoots(m,i*SPAN,SPAN,{groundY,random},wetBank)
  const {vertices:v}=m.pack()
  for(let j=0;j<v.length;j+=STRIDE){
    const [x,y,z]=v.subarray(j,j+3),d=x-path(z)
    assert(Math.abs(treadOffset(d,z))<.165)
    if(Math.abs(d)<.75)assert(y<floor(z)+.14)
  }
 }
 assert(roots>28)
})
