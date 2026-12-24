import test from 'node:test';import assert from 'node:assert/strict'
import {boardChip,boardRingSamples} from '../yakushima-walk/bridge-board-chips.js'
import {Mesh} from '../yakushima-walk/world.js'
import {plank} from '../yakushima-walk/board-grain.js'
import {path,floor} from '../yakushima-walk/trail.js'
test('Local wear adds actual bevel interruptions only to selected cedar tread planks without shifting their structural width',()=>{
 let altered=0,old=[-.5,-.33,.01,.295,.5]
 for(let z=55;z<=89;z+=.25){
  const r=boardRingSamples(z,true)
  assert.equal(r[0],-.5);assert.equal(r.at(-1),.5)
  for(const a of old)assert(r.includes(a))
  if(r.length===old.length)continue
  altered++;assert(r.length<=9)
  let peak=Math.max(...r.map(u=>Math.max(boardChip(z,u,-1,true),boardChip(z,u,1,true))))
  assert(peak>.007&&peak<.024)
  assert.equal(boardChip(z,-.5,-1,false),0)
 }
 assert(altered>25&&altered<78,altered)
 const z=67.5,x=path(z),y=floor(z),m=new Mesh(314)
 plank(m,{x,y,z,w:1.49,d:.222,bend:.014,shade:.88,span:true})
 const v=m.pack().vertices
 for(let i=0;i<v.length;i+=10){
  assert(Math.abs(v[i]-x)<.747)
  assert(Math.abs(v[i+2]-z)<.132)
  assert(v[i+1]<y+.031)
 }
})
