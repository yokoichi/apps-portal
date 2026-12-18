import assert from 'node:assert/strict'
import test from 'node:test'
import {readFile} from 'node:fs/promises'
import {valleyLandUV,valleyLandNear,scanAttribution} from '../yakushima-walk/valley-land.js'
import {terrainAttribution} from '../yakushima-walk/terrain-credit.js'
import {END} from '../yakushima-walk/trail.js'
test('optional valley-color factor follows the same model-space summit and carries survey attribution and shadows without geometry changes',async()=>{
 assert.deepEqual(valleyLandUV(0,END),[.5,.5])
 assert.deepEqual(valleyLandUV(-704,END+704),[0,1])
 assert.ok(!valleyLandNear(0)&&valleyLandNear(552))
 assert.equal(scanAttribution,'Contains modified Copernicus Sentinel data 2023')
 assert.ok(terrainAttribution.includes(scanAttribution))
 const bytes=await readFile(new URL('../yakushima-walk/terrain/valley-land-scan.webp',import.meta.url))
 assert.ok(bytes.length<570_000)
 assert.equal(bytes.subarray(12,16).toString(),'VP8X')
 assert.ok(bytes[20]&0x10,'packed light transmittance in WebP alpha')
})
