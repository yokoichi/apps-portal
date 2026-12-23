import assert from 'node:assert/strict'
import test from 'node:test'
import {groundGroveRunner,finishedGroveRunner} from '../yakushima-walk/forest-tread.js'
import {path,floor,limit} from '../yakushima-walk/trail.js'
import {groundY} from '../yakushima-walk/world.js'
test('long crosswise root retains its trunk connection but develops a narrower irregular seated finger',()=>{
 const at=(d,z,h)=>[path(z)+d,groundY(path(z)+d,z)+h,z]
 const p=[at(2.95,295.359,1.84),at(2.16,295.62,1.03),at(1.35,296.89,-.07),at(-.20,296.95,-.04),at(-1.58,296.99,-.21)]
 const w=[.543,.386,.25,.123,.031],old=groundGroveRunner(p,w,groundY),next=finishedGroveRunner(p,w,groundY)
 assert.deepEqual(next.points.slice(0,2),p.slice(0,2));assert.deepEqual(next.widths.slice(0,2),w.slice(0,2))
 assert.equal(old.points.length,next.points.length)
 let narrower=0,visible=0
 for(let i=2;i<next.points.length;i++){
   const [x,y,z]=next.points[i],r=next.widths[i],g=groundY(x,z),d=Math.abs(x-path(z))
   assert.equal(x,old.points[i][0]);assert.equal(z,old.points[i][2])
   assert.ok(r>0&&r<=old.widths[i]*1.001)
   if(d<limit(z)){
     assert.ok(y<=old.points[i][1]+1e-9)
     assert.ok(y+r<=floor(z)+.115)
     assert.ok(y-r<=g-.015)
     if(r<old.widths[i]*.85)narrower++
     if(y+r>g+.018)visible++
   }
 }
 assert.ok(narrower>=5);assert.ok(visible>=3)
 const [x,y,z]=next.points.at(-1)
 assert.ok(y+next.widths.at(-1)<groundY(x,z)-.015)
})
