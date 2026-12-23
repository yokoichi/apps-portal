import test from 'node:test'
import assert from 'node:assert/strict'
import {Mesh,groundY,STRIDE} from '../yakushima-walk/world.js'
test('small rocks embedded in the steep high Hiryu bank do not show a spherical hanging downhill rim',()=>{
 const x=-5.40538,z=47.2755,y=groundY(x,z),m=new Mesh(456)
 m.rock([x,y,z],.34,.33,.25,1,.85,8,0,'ground')
 const {vertices:v}=m.pack()
 let covered=0,raised=0
 for(let i=0;i<v.length;i+=STRIDE){
   const [a,b,c]=v.subarray(i,i+3),f=v[i+9],g=b-groundY(a,c)
   if(f<.10){assert(g<.018,{f,g});covered++}
   else if(g>.04)raised++
   assert(g<.49,{f,g})
 }
 assert(covered>=24&&raised>=3)
})
