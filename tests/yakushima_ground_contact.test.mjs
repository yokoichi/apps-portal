import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {SKY_W,SKY_H,SKY_BYTES,diffuseUV} from '../yakushima-walk/diffuse-field.js'
import {GROUND_W,GROUND_H,GROUND_Z,GROUND_STEP,groundContactNear,groundContactUV,combineGroundContact,decodeGroundContact} from '../yakushima-walk/ground-contact.js'
test('contact atlas keeps the original sky pixels and UV center, then appends the local fine field',()=>{
 assert.equal(GROUND_W,SKY_W)
 const sky=new Uint8Array(SKY_BYTES).map((v,i)=>i%251),data=new Uint8Array(GROUND_W*GROUND_H*4).fill(147)
 const atlas=combineGroundContact(sky,data)
 assert.deepEqual(atlas.slice(0,SKY_BYTES),sky)
 assert.deepEqual(atlas.slice(SKY_BYTES),data)
 const uv=groundContactUV(0,GROUND_Z)
 assert.equal(uv[0],.5)
 assert.ok(Math.abs(uv[1]*(SKY_H+GROUND_H)-(SKY_H+.5))<1e-9)
 assert.equal(groundContactNear(0),false)
 assert.equal(groundContactNear(200),true)
 assert.equal(groundContactNear(250),true)
 assert.equal(groundContactNear(552),false)
})
test('the fine contact field is bounded, includes both open ground and shaded contacts, and rejects oversized headers',async()=>{
 const b=fs.readFileSync(new URL('../yakushima-walk/materials/forest-ground-contact.ygc',import.meta.url))
 assert.ok(b.length<390000,b.length)
 const raw=b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),data=await decodeGroundContact(raw)
 assert.equal(data.length,GROUND_W*GROUND_H*4)
 let dark=0,open=0,wet=0
 for(let i=0;i<data.length;i+=4){if(data[i]<175)dark++;if(data[i]>239)open++;if(data[i+3]!==255)wet++}
 assert.ok(dark>200&&open>1000,JSON.stringify({dark,open}))
 // Alpha is now a terrain-basin moisture mask; the separate moisture
 // test checks every non-dry sample against its allowed route windows.
 assert.ok(wet>3000&&wet<6500,wet)
 await assert.rejects(decodeGroundContact(raw.slice(0,15)))
})
