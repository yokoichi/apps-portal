import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {surfaceSourceSize, surfaceAtlasSize, surfaceLodLevels, surfaceDetailNear} from '../yakushima-walk/materials.js'
test('enhanced reality-based textures can be omitted from launch and are budgeted',async()=>{
  assert.ok(!surfaceDetailNear(0))
  assert.ok(surfaceDetailNear(45)&&surfaceDetailNear(282)&&surfaceDetailNear(552))
  assert.equal(surfaceSourceSize,672)
  for(const lite of [false,true]){
    assert.ok(surfaceAtlasSize(lite)<=768)
    assert.equal(surfaceLodLevels(lite),1+Math.floor(Math.log2(surfaceAtlasSize(lite))))
  }
  const atlas=await Promise.all(['surface-hd.webp','relief-hd.webp'].map(n=>
    readFile(new URL('../yakushima-walk/materials/'+n,import.meta.url))))
  assert.ok(atlas.every(a=>a.toString('ascii',8,12)==='WEBP'))
  assert.ok(atlas.reduce((n,a)=>n+a.length,0)<1550000)
})
