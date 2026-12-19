import test from 'node:test'
import assert from 'node:assert/strict'
import {Mesh,STRIDE} from '../yakushima-walk/world.js'
import {path,floor} from '../yakushima-walk/trail.js'
test('close cedar fans change angle and roll without adding card faces or moving their attachment',()=>{
 const row=(kind,z)=>{const m=new Mesh(819);m.spray([path(z)+2.7,floor(z)+5,z],.83,2.09,2.19,.33,kind,.8);return m}
 const card=row(6,288),fern=row(5,288),back=row(6,460)
 const n=m=>{const {vertices:v,indices}=m.pack();assert.equal(indices.length,12);return [v,Array.from({length:6},(_,i)=>v[i*STRIDE+4])]}
 const [V,angles]=n(card),[F,fn]=n(fern),[,bn]=n(back)
 assert.deepEqual(Array.from(V.slice(0,3)),Array.from(F.slice(0,3)))
 assert.deepEqual(Array.from(V.slice(10,13)),Array.from(F.slice(10,13)))
 assert(Math.abs(angles[2]-angles[0])>.002)
 assert.equal(fn[0],fn[2]);assert.equal(bn[0],bn[2])
 assert(V[2*STRIDE+7]>.4&&V[2*STRIDE+7]<1.1)
})
