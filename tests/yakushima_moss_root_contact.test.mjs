import test from 'node:test'
import assert from 'node:assert/strict'
import {mossRootBands} from '../yakushima-walk/forest-tread.js'
import {path,limit,floor} from '../yakushima-walk/trail.js'
import {groundY} from '../yakushima-walk/world.js'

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
