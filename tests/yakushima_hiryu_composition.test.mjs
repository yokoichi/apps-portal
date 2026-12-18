import test from 'node:test'
import assert from 'node:assert/strict'
import {hiryuLevel,hiryuWidth,hiryuBend} from '../yakushima-walk/cascade-sculpt.js'
import {STRIDE,chunk,groundY} from '../yakushima-walk/world.js'
import {path,limit} from '../yakushima-walk/trail.js'
test('Hiryu reads as one continuous flume through the central climb, not stair steps',()=>{
 let min=100,max=-100
 for(let i=0;i<=100;i++){
  const t=.20+.43*i/100,u=hiryuBend(t)
  const slope=(hiryuLevel(t+.005,u)-hiryuLevel(t-.005,u))/.01
  min=Math.min(min,slope);max=Math.max(max,slope)
  assert.ok(hiryuWidth(t)<1.03)
  if(t>.28)assert.ok(hiryuWidth(t)<.81)
 }
 assert.ok(min>3.8&&max<14.,{min,max})
 assert.ok(hiryuLevel(.86,0)-hiryuLevel(.14,0)>4.9)
})
test('new flume geometry stays behind the trail and includes deep root-facing granite walls',()=>{
 const {vertices:v}=chunk(1)
 let count=0,max=-Infinity,high=0
 for(let i=0;i<v.length;i+=STRIDE){
  const [x,y,z,,,,kind]=v.subarray(i,i+7)
  if(kind!==24)continue
  count++
  assert.ok(x-path(z)<-limit(z)-.24)
  max=Math.max(max,y)
  if(y>groundY(x,z)+2.8)high++
 }
 assert.ok(count>1200&&max>5.8&&high>80,{count,max,high})
})

test('only the two secondary films select the soft water folds',()=>{
 const thirds=[0,0,0,0]
 for(const id of [0,1,2,5,11]){
  const {vertices:v}=chunk(id)
  let marked=0
  for(let i=0;i<v.length;i+=STRIDE){
   const [x,,z,,,,kind,tint,u,flow]=v.subarray(i,i+STRIDE)
   if(kind!==24||tint<1.1)continue
   assert.ok(z>38&&z<46&&x<path(z)-limit(z))
   assert.ok(Math.abs(u)<1.001&&flow>=-.882&&flow<=4.802)
   thirds[Math.floor((flow+.882)/1.425)]++
   marked++
  }
  assert.equal(marked,id===1?912:0)
 }
 assert.ok(thirds.every(x=>x>0))
})
