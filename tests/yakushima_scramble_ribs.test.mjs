import assert from 'node:assert/strict'
import test from 'node:test'
import {Mesh,STRIDE,SPAN,groundY,random} from '../yakushima-walk/world.js'
import {path,floor,limit} from '../yakushima-walk/trail.js'
import {scrambleRibs} from '../yakushima-walk/scramble-ribs.js'
test('exposed uphill ledges and shrubs are held outside the narrow dirt tread',()=>{
 let rock=0,buried=0,exposed=0,roots=0
 for(let base=17*SPAN;base<551;base+=SPAN){
  const m=new Mesh(31)
  scrambleRibs(m,base,SPAN,{path,floor,limit,groundY,random})
  const {vertices:v}=m.pack()
  for(let i=0;i<v.length;i+=STRIDE){
   const [x,y,z,,,,kind]=v.subarray(i,i+7),d=Math.abs(x-path(z)),h=y-groundY(x,z)
   if(kind===35){
    rock++
    assert.ok(d>limit(z)+.94)
    if(h<-.11)buried++
    if(h>.20)exposed++
   }
   if(kind===31&&d<limit(z)+.13){roots++;assert.ok(y<floor(z)+.21)}
  }
 }
 assert.ok(rock>1800&&buried>420&&roots>53&&exposed>640,JSON.stringify({rock,buried,roots,exposed}))
})
