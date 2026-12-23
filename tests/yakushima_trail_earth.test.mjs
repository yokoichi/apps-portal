import test from 'node:test'
import assert from 'node:assert/strict'
import {treadEarthWeight} from '../yakushima-walk/trail-earth.js'
import {readFileSync} from 'node:fs'
test('old-growth wet soil is restricted to the moss forest trail, not river, deck, summit or far hills',()=>{
 assert.equal(treadEarthWeight(0,128,3),0)
 assert.equal(treadEarthWeight(0,65,3),0)
 assert.equal(treadEarthWeight(0,552,3),0)
 assert.equal(treadEarthWeight(2,282,3),0)
 assert.equal(treadEarthWeight(0,282,30),0)
 assert.ok(treadEarthWeight(0,282,3)>.95)
})
test('the forest ground material layers wet humus after existing scanned surface and before moss response',()=>{
 const s=readFileSync(new URL('../yakushima-walk/shaders.js',import.meta.url),'utf8')
 assert.match(s,/treadEarthWeight\(uv.x,p.z,dist\)/)
 assert.ok(s.indexOf('treadEarthWeight(uv.x,p.z,dist)')>s.indexOf('base=mix(base,tint,scan*alive)'))
 assert.ok(s.indexOf('treadEarthWeight(uv.x,p.z,dist)')<s.indexOf('float mossResponse='))
})
