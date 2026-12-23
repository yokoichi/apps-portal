import test from 'node:test'
import assert from 'node:assert/strict'
import {sevenStoneWeight,shapeSevenStone} from '../yakushima-walk/seven-tread-stones.js'
import {groundY} from '../yakushima-walk/world.js'
import {path,floor} from '../yakushima-walk/trail.js'
test('art-directed seven cedar tread stones turn and settle into the actual soil without raising the route',()=>{
 const z=243.2,x=path(z)+.2,y=floor(z)-.20,rx=.82,ry=.31,rz=.30
 assert(sevenStoneWeight(z,rx)>.9)
 assert.equal(sevenStoneWeight(135,rx),0);assert.equal(sevenStoneWeight(490,rx),0)
 let delta=0
 for(let j=0;j<8;j++)for(let k=0;k<9;k++){
  const f=Math.sin((j/7-.5)*Math.PI),a=k*Math.PI*2/9,t=Math.sqrt(Math.max(0,1-f*f))
  const p=[x+rx*t*Math.cos(a),y+ry*f,z+rz*t*Math.sin(a)]
  const q=shapeSevenStone(p,{x,y,z,rx,ry,rz,f,a,seed:2.7},groundY,path,floor)
  assert(q[1]<=p[1]+.001)
  if(f<-.11)assert(q[1]<groundY(q[0],q[2])-.008)
  delta+=Math.hypot(q[0]-p[0],q[2]-p[2])
 }
 assert(delta>2)
})
