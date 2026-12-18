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
