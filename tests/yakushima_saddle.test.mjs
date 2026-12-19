import test from 'node:test'
import assert from 'node:assert/strict'
import {chunk,SPAN,STRIDE,groundY} from '../yakushima-walk/world.js'
import {path,floor,limit} from '../yakushima-walk/trail.js'
test('the named pass has a planted post and roots which remain under ankle height on the path',()=>{
 const {vertices:v}=chunk(Math.floor(416/SPAN))
 let bodies=0,root=0,rooted=0
 for(let k=0;k<v.length;k+=STRIDE){
  const [x,y,z,,,,mat]=v.subarray(k,k+7),d=Math.abs(x-path(z))
  if(mat===65){
    bodies++
    assert.ok(d>limit(z)+.54&&z>413&&z<417)
  }
  if(mat===31&&z>412&&z<420&&d<limit(z)+.15){
   root++
   assert.ok(y<floor(z)+.20,{x,y,z})
   if(y<groundY(x,z)-.065)rooted++
  }
 }
 assert.ok(bodies===4&&root>32&&rooted>5,{bodies,root,rooted})
})

test('rest benches and direction post contact uneven ground without moving the trail',async()=>{
 const {saddleRestDressing}=await import('../yakushima-walk/tsuji-ridge.js')
 const {random}=await import('../yakushima-walk/world.js')
 const parts=[]
 const m={R:random(119),box:(p,w,h,d,kind)=>parts.push({p,w,h,d,kind}),rock(){},rect(){}}
 saddleRestDressing(m,{path,floor,groundY,limit,random})
 const feet=parts.filter(p=>p.kind===3&&p.w>.3&&p.h>.15)
 const post=parts.find(p=>p.kind===3&&p.h>1.6)
 assert.equal(feet.length,4)
 assert.ok(post)
 for(const {p:[x,y,z],h,w,d} of [...feet,post])
   for(const a of [-.5,.5])for(const b of [-.5,.5])
     assert.ok(y-h*.5<groundY(x+a*w,z+b*d)-.12&&Math.abs(x+a*w-path(z+b*d))>limit(z+b*d)+.30)
})

test('seat timbers are closed meshes with worn edges outside the walking lane',async()=>{
 const {saddleSeatTimber}=await import('../yakushima-walk/tsuji-ridge.js')
 const z=414
 const polygons=[]
 const m={rect:(a,b,c,d,mat)=>polygons.push({points:[a,b,c,d],mat})}
 saddleSeatTimber(m,path(z)+2.64,floor(z)+.44,z,.161,.102,2.19,.91,.013,1.6)
 const points=polygons.flatMap(p=>p.points)
 assert(points.length>20)
 assert(points.every(([x,y,z])=>Math.abs(x-path(z))>limit(z)+.3 && y<floor(414)+.51))
 assert(polygons.every(p=>p.mat===3))
 const incidence=new Map()
 for(const {points:p} of polygons)for(let k=0;k<4;k++){
   const edge=[JSON.stringify(p[k]),JSON.stringify(p[(k+1)%4])].sort().join('|')
   incidence.set(edge,1+(incidence.get(edge)||0))
 }
 assert([...incidence.values()].every(n=>n===2))
})
