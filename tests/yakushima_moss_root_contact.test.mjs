import test from 'node:test'
import assert from 'node:assert/strict'
import {mossRootBands,compactCedarRib} from '../yakushima-walk/forest-tread.js'
import {path,limit,floor} from '../yakushima-walk/trail.js'
import {groundY,Mesh} from '../yakushima-walk/world.js'

test('shallow root fingers create a low exposed crown with both edges and both ends in the dirt',()=>{
 const sample=(d,z,h)=>[path(z)+d,groundY(path(z)+d,z)+h,z]
 const points=[sample(2.12,282.47,-.09),sample(1.21,282.68,.06),sample(.72,282.92,.04),sample(.40,283.24,-.037),sample(.19,283.63,-.054)]
 const strips=mossRootBands(points,[.175,.105,.077,.036,.011],groundY,1.7)
 assert(strips.length>=18)
 let exposed=0
 for(let i=0;i<strips.length;i++){
   const row=strips[i]
   assert(row.length===9)
   for(let j=0;j<row.length;j++){
     const [x,y,z]=row[j],land=groundY(x,z)
     if(i===0||i===strips.length-1||j===0||j===row.length-1)assert(y<land-.029)
     if(y>land+.032)exposed++
     if(Math.abs(x-path(z))<limit(z))assert(y<floor(z)+.135)
   }
 }
 assert(exposed>18)
})

test('short branch ribs by Seven Cedars embed at the edges but do not alter the walking plane',()=>{
 const m=new Mesh(27),z=251.52
 const at=(d,dz,h)=>[path(z+dz)+d,groundY(path(z+dz)+d,z+dz)+h,z+dz]
 const points=[at(1.59,-.46,-.113),at(.73,-.09,-.065),at(0,.22,-.048),at(-.54,.076,-.013),at(-1.37,-.31,-.094)]
 const V=compactCedarRib(m,points,[.226,.145,.076,.059,.026],.81,groundY,2.61)
 assert(V.length===9)
 let above=0
 for(let i=0;i<V.length;i++)for(let j=0;j<V[i].length;j++){
  const [x,y,z]=V[i][j],g=groundY(x,z)
  if(i===0||i===V.length-1||j===0||j===V[i].length-1)assert(y<g-.029)
  if(Math.abs(x-path(z))<limit(z)+.05)assert(y<=floor(z)+.119)
  if(y>g+.025)above++
 }
 assert(above>4)
 assert.equal(m.pack().indices.length/3,80)
})

test('moss-side cedar root trunks preserve their joins and bury the fine reaches along the real trail',async()=>{
 const {groundGroveRunner}=await import('../yakushima-walk/forest-tread.js')
 const h=(d,z,dy)=>[path(z)+d,groundY(path(z)+d,z)+dy,z]
 const points=[h(2.1,282.47,.91),h(1.66,282.62,.41),h(1.23,282.95,.19),h(.63,283.24,.21),h(.21,283.72,.24)]
 const widths=[.39,.25,.17,.09,.027]
 const result=groundGroveRunner(points,widths,groundY)
 assert.deepEqual(result.points.slice(0,2),points.slice(0,2))
 assert.deepEqual(result.widths.slice(0,2),widths.slice(0,2))
 assert.equal(result.points.length,result.widths.length)
 assert(result.points.length>=10)
 for(let i=3;i<result.points.length;i++){
   const [x,y,z]=result.points[i],ground=groundY(x,z)
   if(z>283)assert(y-result.widths[i]<=ground-.019)
   if(Math.abs(x-path(z))<1.3)assert(y+result.widths[i]<=floor(z)+.13)
 }
 const [x,y,z]=result.points.at(-1)
 assert(y+result.widths.at(-1)<groundY(x,z)-.015)
})
