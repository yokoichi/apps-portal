import test from 'node:test'
import assert from 'node:assert/strict'
import {leafPocketSites,packGroveLeafPockets} from '../yakushima-walk/moss-floor-leaf-pockets.js'
import {Mesh,groundY,random,wetBank,SPAN} from '../yakushima-walk/world.js'
import {path,limit} from '../yakushima-walk/trail.js'
test('leaf pockets form local irregular banks of damp forest litter with ground-seated edges, never in the water or over the main tread',()=>{
 const env={path,limit,random,groundY,wetBank}
 let triangles=0,pockets=0
 for(let b=240;b<=336;b+=SPAN){
  const m=new Mesh(8)
  const count=packGroveLeafPockets(m,b,SPAN,env)
  const {vertices:v,indices:f}=m.pack()
  assert.equal(f.length/3,count*6)
  assert(count<=220)
  for(let i=0;i<v.length;i+=10){
   const [x,y,z,,,,kind]=v.subarray(i,i+7),d=Math.abs(x-path(z))
   assert([56,57].includes(kind))
   assert(z>263&&z<329&&d>.34&&d<1.66&&!wetBank(x-path(z),z,.12))
   assert(y-groundY(x,z)>.0001&&y-groundY(x,z)<.03)
  }
  triangles+=f.length/3
  pockets+=leafPocketSites(b,SPAN,env).length
 }
 assert(triangles>2000&&triangles<6600,JSON.stringify({triangles,pockets}))
 console.log({triangles,pockets})
})
