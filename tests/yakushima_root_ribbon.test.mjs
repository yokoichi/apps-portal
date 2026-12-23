import test from 'node:test'
import assert from 'node:assert/strict'
import {mossRootBands} from '../yakushima-walk/forest-tread.js'
import {groundY} from '../yakushima-walk/world.js'
import {path,floor,limit} from '../yakushima-walk/trail.js'
test('long exposed moss forest runner is densely sampled with low rounded crown and buried tips',()=>{
 const at=(d,z,h)=>[path(z)+d,groundY(path(z)+d,z)+h,z]
 const p=[at(2.12,284.1,-.09),at(1.21,284.3,.06),at(.72,284.5,.04),at(.4,284.65,-.037),at(.19,284.83,-.054)]
 const r=[.175,.105,.077,.036,.011]
 const bands=mossRootBands(p,r,groundY,1.7)
 assert(bands.length>=25)
 let exposed=0
 for(let i=0;i<bands.length;i++)for(let k=0;k<9;k++){
   const [x,y,z]=bands[i][k],land=groundY(x,z)
   if(i===0||i===bands.length-1||k===0||k===8)assert(y<=land-.029)
   if(Math.abs(x-path(z))<limit(z)+.05)assert(y<=floor(z)+.119)
   if(y>land+.025)exposed++
 }
 assert(exposed>20)
})
