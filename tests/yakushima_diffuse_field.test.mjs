import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {SKY_W,SKY_H,decodeDiffuse,diffuseNear,diffuseUV} from '../yakushima-walk/diffuse-field.js'
const b=fs.readFileSync(new URL('../yakushima-walk/materials/forest-irradiance.yil',import.meta.url))
const buf=b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)
test('offline Blender sky bake is small, bounded in world coordinates and varies through the route',async()=>{
 const a=await decodeDiffuse(buf)
 assert.equal(a.length,SKY_W*SKY_H*4)
 assert.ok(b.length<70000)
 assert.deepEqual(diffuseUV(-26,0),[.5/SKY_W,.5/SKY_H])
 assert.deepEqual(diffuseUV(26,552),[(SKY_W-.5)/SKY_W,(SKY_H-.5)/SKY_H])
 assert.ok(!diffuseNear(0)&&diffuseNear(78)&&!diffuseNear(552))
 let min=255,max=0,deviating=0,open=0
 for(let i=0;i<a.length;i+=4){
    min=Math.min(min,a[i]);max=Math.max(max,a[i])
    if(a[i]>150)open++
    if(Math.abs(a[i]-a[i+1])>16)deviating++
 }
 assert.ok(min<30&&max>230&&deviating>2500&&open>200,JSON.stringify({min,max,deviating,open}))
 const broke=buf.slice(0)
 const h=new DataView(broke)
 h.setUint32(8,1000000000,true)
 await assert.rejects(()=>decodeDiffuse(broke),/header/)
})
