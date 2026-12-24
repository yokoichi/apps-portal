import test from 'node:test'
import assert from 'node:assert/strict'
import {Mesh,groundY} from '../yakushima-walk/world.js?v=20261224.4'
import {buildRouteTile} from '../yakushima-walk/route-mesh.js'
import {needsRootSeat} from '../yakushima-walk/steep-root-seat.js'
import {path} from '../yakushima-walk/trail.js'
test('visible upper-slope cedar runners do not bridge unsupported terrain hollows',()=>{
 const old=Mesh.prototype.tube,bad=[]
 let checked=0
 Mesh.prototype.tube=function(p,r,k,...a){
  if(k===31&&p.length===5&&r[0]>.075&&p[0][2]>427&&p[0][2]<543&&Math.abs(p[0][0]-path(p[0][2]))<9){
   checked++
   if(needsRootSeat(p,r,groundY))bad.push(p[0])
  }
  return old.call(this,p,r,k,...a)
 }
 try{for(let i=17;i<=22;i++)buildRouteTile(i)}finally{Mesh.prototype.tube=old}
 assert(checked>200,checked)
 assert.equal(bad.length,0,JSON.stringify(bad.slice(0,10)))
})
