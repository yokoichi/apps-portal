import test from 'node:test'
import assert from 'node:assert/strict'
import {chunk,groundY,STRIDE} from '../yakushima-walk/world.js'
import {path} from '../yakushima-walk/trail.js'
test('visible earth trail litter uses folded, terrain-seated leaves instead of hovering paper diamonds',()=>{
 let leaves=0,old=0,largeGap=0
 for(const i of [1,4,5,7,10,15,17,20,21]){
  const {vertices:v}=chunk(i)
  for(let j=0;j<v.length;j+=STRIDE){
   const x=v[j],y=v[j+1],z=v[j+2],kind=v[j+6]
   if(z<17||z>541||z>54&&z<90||Math.abs(x-path(z))>1.6)continue
   if(kind===17)old++
   if(kind!==56&&kind!==57)continue
   if(y-groundY(x,z)>.027)largeGap++
   leaves++
  }
 }
 assert.equal(old,0,'old paper diamonds')
 assert.equal(largeGap,0,'raised leaves')
 assert.ok(leaves>1900,leaves)
})
