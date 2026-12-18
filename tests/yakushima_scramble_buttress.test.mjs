import test from 'node:test'
import assert from 'node:assert/strict'
import {rootFlare} from '../yakushima-walk/scramble-buttress.js'
import {STRIDE,chunk,groundY} from '../yakushima-walk/world.js'
import {path,limit} from '../yakushima-walk/trail.js'

test('buttress skirts descend beneath uneven ground and stop before the tread',()=>{
 const p=[[3,3,513],[2.7,2.9,513.35],[2.45,1.68,513.8],[2.3,1.1,514.4],[2.03,.8,514.9]]
 const env={groundY:(x,z)=>1+.17*Math.sin((x+z)*5),path:()=>0,limit:()=>.88}
 const rows=rootFlare(p,.68,env)
 assert.ok(rows.length>5)
 let pins=0
 for(const row of rows){
  assert.ok(row[3][1]>row[0][1]-.16)
  for(const v of [row[0],row.at(-1)]){
   if(v[1]<env.groundY(v[0],v[2])-.024)pins++
   assert.ok(Math.abs(v[0])>env.limit(v[2])+.23)
  }
 }
 assert.ok(pins>rows.length)
 const tooNear=p.map(([x,y,z])=>[x-2,y,z])
 assert.equal(rootFlare(tooNear,.68,env).length,0)
})

test('the actual upper-slope timber skirts are supported and outside the walking corridor',()=>{
 let n=0,beds=0
 for(const id of [20,21]){
  const {vertices:v}=chunk(id)
  for(let i=0;i<v.length;i+=STRIDE){
   if(v[i+6]!==31||v[i+8]>-.1)continue
   const [x,y,z]=v.subarray(i,i+3)
   n++
   if(y<groundY(x,z)-.028)beds++
   assert.ok(Math.abs(x-path(z))>limit(z)+.23)
  }
 }
 assert.ok(n>300&&beds>n*.19,{n,beds})
})

test('large cedar root tops blend continuously into dirt between trunk and trail',async()=>{
 const {ridgeCedarRib}=await import('../yakushima-walk/scramble-buttress.js')
 const p=[[2.5,1.75,514],[2.2,1.05,514.62],[1.7,.71,515.31],[1.2,.541,516.1],[.94,.35,516.7]]
 const env={groundY:(x,z)=>.45+.09*Math.sin(z*5+x)+.12*x,path:()=>0,limit:()=>.70}
 const rows=ridgeCedarRib(p,.72,env)
 assert.equal(rows.length,25)
 for(let j=0;j<rows.length;j++){
   const row=rows[j]
   assert(row.length===11)
   for(const [x,y,z] of [row[0],row.at(-1)])assert(y<env.groundY(x,z)-.035)
   if(j>11)for(const [x,y,z] of row)assert(y-env.groundY(x,z)<.38)
   if(j===24)for(const [x,y,z] of row)assert(y<env.groundY(x,z)-.035)
 }
})
