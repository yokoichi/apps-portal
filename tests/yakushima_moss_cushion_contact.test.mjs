import test from 'node:test'
import assert from 'node:assert/strict'
import {Mesh} from '../yakushima-walk/world.js'
import {conformMossCushion} from '../yakushima-walk/moss-cushion-contact.js'
test('moss on a steep slope follows the rendered substrate, rather than dangling as a dark disk',()=>{
 const m=new Mesh(9),p=[0,4,0],rx=.16,ry=.075,rz=.19
 m.rock(p,rx,ry,rz,18,.85,5)
 const ground=(x,z)=>4+1.7*x+.47*z
 const t=conformMossCushion(m,0,m.n,p,rx,ry,rz,ground)
 assert(t>.9)
 let buried=0,raised=0
 for(let i=0;i<m.n*10;i+=10){
  const [x,y,z]=m.v.subarray(i,i+3),f=m.v[i+9],g=ground(x,z)
  if(f<.01){assert(y<g-.01);buried++}
  if(f>.7){assert(y>g+.005&&y<g+.09);raised++}
 }
 assert(buried>4&&raised>4)
})

test('actual Seven Cedars hillside and moss forest detail build with finite supported ground dressing',async()=>{
 const {chunk,closeDetail}=await import('../yakushima-walk/world.js')
 for(const x of [chunk(10),chunk(11),chunk(12),closeDetail(24),closeDetail(29)]){
  assert(x.vertices.length>0);assert(x.indices.length>0)
  assert(x.vertices.every(Number.isFinite))
 }
})
