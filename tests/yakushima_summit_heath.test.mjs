import {test} from 'node:test'
import assert from 'node:assert/strict'
import {groundY, Mesh, random, STRIDE} from '../yakushima-walk/world.js'
import {limit, path} from '../yakushima-walk/trail.js'
import {summitHeath} from '../yakushima-walk/summit-heath.js'

test('summit heath is deterministic, has real blade surfaces, stays off the walk, and bounds the draw cost',()=>{
  function build(){
    const m=new Mesh(87512),rooted=[]
    const tube=m.tube.bind(m)
    m.tube=(points,...args)=>{
      if(points.length===3)rooted.push(points[0])
      tube(points,...args)
    }
    summitHeath(m,{path,groundY,shelfTop:()=>-Infinity,random})
    assert(rooted.length>=68&&rooted.length<=104)
    for(const p of rooted)assert(p[1]>=groundY(p[0],p[2])-.075)
    return m.pack()
  }
  const a=build(),b=build()
  assert.deepEqual(a.vertices,b.vertices)
  assert.deepEqual(a.indices,b.indices)
  assert(a.indices.length/3<32000)
  let leaves=0,minimum=Infinity
  for(let i=0;i<a.vertices.length;i+=STRIDE){
    const [x,y,z,,,,kind]=a.vertices.subarray(i,i+7)
    assert(Number.isFinite(y))
    minimum=Math.min(minimum,Math.abs(x-path(z))-limit(z))
    if(kind===54)leaves++
  }
  assert(leaves>15000)
  assert(minimum>.39,minimum)
})
