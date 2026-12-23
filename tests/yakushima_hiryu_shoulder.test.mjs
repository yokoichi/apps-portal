import test from 'node:test'
import assert from 'node:assert/strict'
import {chunk,STRIDE} from '../yakushima-walk/world.js'
import {createHash} from 'node:crypto'
import {dryShoulderWeight} from '../yakushima-walk/hiryu-shoulder.js'
import {hiryuWidth,hiryuBend} from '../yakushima-walk/cascade-sculpt.js'

test('dry granite smoothing excludes every wetted central channel and outer buried edges',()=>{
 for(let t=.15;t<.84;t+=.04){
  const w=hiryuWidth(t),c=hiryuBend(t)
  assert.equal(dryShoulderWeight(t,c+w+.2,.5,w,c,1),0)
  assert(dryShoulderWeight(t,c+w+1.12,.62,w,c,1)>.05)
  assert.equal(dryShoulderWeight(t,c+w+1.12,.98,w,c,1),0)
 }
 assert.equal(dryShoulderWeight(.4,2.2,.6,.8,0,.08),0)
})
test('all water and foam vertices stay byte-identical to the prior actual scene',()=>{
 const {vertices:v}=chunk(1),h=createHash('sha256')
 let wet=0
 for(let i=0;i<v.length;i+=STRIDE)if([4,24,27,75].includes(v[i+6])){
   h.update(Buffer.from(v.buffer,v.byteOffset+i*4,STRIDE*4));wet++
 }
 assert.equal(wet,7842)
 assert.equal(h.digest('hex'),'27ebdf3ce68aaebdd74c9d9deb4b07323c7b04e28c8e82b543b169b4ebd94f95')
})
