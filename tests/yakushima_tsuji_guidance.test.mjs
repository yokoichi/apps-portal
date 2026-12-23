import test from 'node:test'
import assert from 'node:assert/strict'
import {chunk,SPAN,STRIDE,groundY} from '../yakushima-walk/world.js'
import {path,limit,floor} from '../yakushima-walk/trail.js'
test('the off-path interpretive guidance board and planted named sign are readable in the same landmark area',()=>{
 const {vertices:v}=chunk(Math.floor(416/SPAN))
 let plaque=0,guide=0,roots=0,sides=new Set()
 for(let i=0;i<v.length;i+=STRIDE){
  const [x,y,z,,,,kind]=v.subarray(i,i+7),d=x-path(z)
  if(kind===65){plaque++;assert(d>limit(z)+.45)}
  if(kind===85){guide++;sides.add(Math.sign(d));assert(d<-(limit(z)+.25));assert(z>414&&z<418);assert(y>groundY(x,z)+.4)}
  if(kind===31&&z>412&&z<420&&Math.abs(d)<limit(z)&&y>groundY(x,z)+.025){
   roots++;assert(y<floor(z)+.20)
  }
 }
 assert.equal(plaque,4);assert.equal(guide,4);assert.equal(sides.size,1)
 assert(roots>=12,roots)
})
