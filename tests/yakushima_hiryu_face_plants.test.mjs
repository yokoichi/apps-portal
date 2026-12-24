import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Mesh,chunk,groundY} from '../yakushima-walk/world.js'
import {path,limit} from '../yakushima-walk/trail.js'
test('real moist-face ferns attach only to selected dry granite shoulders, never to flume water',()=>{
 const orig=Mesh.prototype.append
 let sites=[],tri=0
 Mesh.prototype.append=function(p){
   const v=p.vertices
   if(v.length>5000&&v.length<12000&&v[2]>37.5&&v[2]<45.9&&v[0]-path(v[2])<-2.4&&v[6]===51){
     sites.push([v[0],v[1],v[2]]);tri+=p.indices.length/3
     for(let i=0;i<v.length;i+=10){
       const [x,y,z,nx,ny,nz,kind]=v.subarray(i,i+7)
       assert.ok(x-path(z)<-limit(z)-.40)
       assert.ok(y>groundY(x,z)+.06)
       assert.ok(kind===51||kind===58)
     }
   }
   return orig.call(this,p)
 }
 try{chunk(1)}finally{Mesh.prototype.append=orig}
 assert.equal(sites.length,16);assert.ok(tri<21000)
 for(let i=0;i<sites.length;i++)for(let j=0;j<i;j++)assert.ok(Math.hypot(...sites[i].map((x,k)=>x-sites[j][k]))>.58)
})
