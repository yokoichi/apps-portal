import test from 'node:test'
import assert from 'node:assert/strict'
import {GROUND_H,GROUND_Z,groundContactNear,groundContactUV,groundContactRow} from '../yakushima-walk/ground-contact.js'
import {SKY_H} from '../yakushima-walk/diffuse-field.js'
test('near-contact retains quarter-metre moss rows and adds half-metre rows along the rest of the trail',()=>{
 assert.equal(GROUND_Z,12)
 assert.equal(GROUND_H,1309)
 for(const [z,row] of [[12,0],[12.5,1],[209.5,395],[210,396],[210.25,397],[339.75,915],[340,916],[340.5,917],[536,1308]]){
  assert.equal(groundContactRow(z),row)
  const uv=groundContactUV(0,z)
  assert.ok(Math.abs(uv[1]*(SKY_H+GROUND_H)-(SKY_H+.5+row))<1e-8)
 }
 assert.equal(groundContactNear(0),false)
 for(const z of [8,37,135,200,250,450,530])assert.equal(groundContactNear(z),true)
 assert.equal(groundContactNear(552),false)
})
