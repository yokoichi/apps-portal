import test from 'node:test'
import assert from 'node:assert/strict'
import {Mesh,groundY} from '../yakushima-walk/world.js'
import {path,floor,limit} from '../yakushima-walk/trail.js'
import {realNeedleSite,realNeedleSpray} from '../yakushima-walk/real-needle-spray.js'
test('side-facing pencil-sized cedar twig has individual needle surfaces and remains clear of soil and player',()=>{
 const p=[path(366.86)+3.96,floor(366.86)+1.36,366.86]
 assert(realNeedleSite(p,1.10,path,floor))
 assert(!realNeedleSite([path(366.86)+12,p[1],p[2]],1.1,path,floor))
 const m=new Mesh(7)
 const n=realNeedleSpray(m,{p,angle:7.913,length:1.097,rise:-.005,shade:1.14,seed:9707},{path,floor,limit,groundY})
 assert(n>40&&n<100)
 assert(m.m/3<650)
 for(let i=0;i<m.n*10;i+=10){const [x,y,z]=m.v.subarray(i,i+3);assert(y>groundY(x,z)+.05);assert(Math.abs(x-path(z))>limit(z)+.42||y>floor(z)+2.69)}
})
