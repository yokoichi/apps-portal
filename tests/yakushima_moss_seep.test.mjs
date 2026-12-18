import test from 'node:test'
import assert from 'node:assert/strict'
import {path,floor,limit} from '../yakushima-walk/trail.js'
import {groundY,Mesh,packLayers,SPAN} from '../yakushima-walk/world.js'
import {mossSeep,seepActive,seepBed,seepDepth,carveSeep} from '../yakushima-walk/moss-seep.js'
test('small rainwater bed stays outside the route, with a continuously descending centre and grounded shelves',()=>{
 let total=0,down=0
 for(let z=262;z<296;z+=.10){
  if(!seepActive(z)){assert.equal(seepDepth(-7,z),0);continue}
  const p=seepBed(z)
  assert(p.level>=down);down=p.level
  assert(p.x-p.width-1.36>limit(z)+.13)
  for(const d of [-.72,0,.72])assert.equal(carveSeep(floor(z),d,z),floor(z))
 }
 for(let i=10;i<15;i++){
  const m=new Mesh(67+i)
  total+=mossSeep(m,i*SPAN,SPAN,{path,groundY,random:s=>()=>((s=s*16807%2147483647)/2147483647)})
  const {vertices,indices}=m.pack(), layers=packLayers(vertices,indices)
  for(let j=layers.opaque;j<layers.ordered.length;j+=3){
    const v=layers.ordered[j]*10
    assert.equal(vertices[v+6],75)
    assert(Math.abs(vertices[v]-path(vertices[v+2]))>2.5)
  }
 }
 assert(total>410)
})


test('two off-trail pools contain a bounded shallow bed without floating gravel',()=>{
 const m=new Mesh(44299)
 mossSeep(m,264,24,{path,groundY,random:s=>()=>((s=s*16807%2147483647)/2147483647)})
 const {vertices,indices}=m.pack()
 const depths=[0,0],gravel=[0,0],seated=[0,0]
 for(let i=0;i<vertices.length;i+=10){
   const [x,y,z,,,,kind]=vertices.subarray(i,i+7)
   const pool=z>267.4&&z<270.05?0:z>275.5&&z<277.84?1:-1
   if(pool<0)continue
   const h=y-groundY(x,z)
   if(kind===75&&h>.29)depths[pool]++
   if(kind===52){
     if(seepBed(z).level-y>.037)gravel[pool]++
     if(h<-.015)seated[pool]++
   }
 }
 assert(depths.every(n=>n>28))
 assert(gravel.every(n=>n>360))
 assert(seated.every(n=>n>280))
 assert(indices.length/3<14000,'bound the fully dressed stream triangle count')
})
