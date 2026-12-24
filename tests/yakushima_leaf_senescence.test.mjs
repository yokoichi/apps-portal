import test from 'node:test'
import assert from 'node:assert/strict'
import {ageBroadleaf,senescentLeaf} from '../yakushima-walk/broadleaf-age.js'
import {chunk} from '../yakushima-walk/world.js'
test('Evergreen turnover is rare, deterministic and distinguishes the leaf body from an aged margin',()=>{
 let picked=0
 for(let i=0;i<1000;i++){
  const p=[i*.037,15+i*.007,300+i*.012]
  const yes=senescentLeaf(p,i%4,.91)
  assert.equal(yes,senescentLeaf(p,i%4,.91))
  if(yes)picked++
 }
 assert(picked>=14&&picked<=90,picked)
 const middle=ageBroadleaf(.5,.45,.48,.41),edge=ageBroadleaf(.96,.86,.65,.41)
 assert(edge[3]>middle[3])
 assert(edge[0]>middle[0]);assert(edge[1]<middle[1])
})
test('Rare whole aging broadleaves exist on actual rendered camera-side trees without changing leaf material per triangle',()=>{
 let old=0,green=0
 for(let i=1;i<=18;i++){
  const {vertices:v,indices:f}=chunk(i)
  for(let j=0;j<f.length;j+=3){
   const kind=v[f[j]*10+6]
   if(kind===54||kind===90){
    assert.equal(v[f[j+1]*10+6],kind);assert.equal(v[f[j+2]*10+6],kind)
    if(kind===90)old++;else green++
   }
  }
 }
 assert(old>100&&old/(green+old)<.09,{old,green})
})
