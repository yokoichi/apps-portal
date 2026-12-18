import assert from 'node:assert/strict'
import test from 'node:test'
import {readFile} from 'node:fs/promises'
import {mossBakeNear,MOSS_RES} from '../yakushima-walk/moss-bake.js'
test('the moss canopy bake has mipmap-compatible dimensions and is optional at startup',async()=>{
  assert.ok(!mossBakeNear(0)&&mossBakeNear(90)&&mossBakeNear(282))
  assert.ok(!mossBakeNear(552))
  const p=await readFile(new URL('../yakushima-walk/materials/moss-stems.png',import.meta.url))
  assert.ok(p.length<550000)
  assert.equal(p.readUInt32BE(16),MOSS_RES)
  assert.equal(p.readUInt32BE(20),MOSS_RES)
  assert.equal(p[25],6)
})
