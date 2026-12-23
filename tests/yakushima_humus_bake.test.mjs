import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {humusDetailWeight,humusDetailNear,HUMUS_SIZE} from '../yakushima-walk/humus-detail.js'
test('new soil relief blends only into forest tread and fades before distant terrain',()=>{
 assert(humusDetailWeight(0,282,2)>.95)
 for(const [d,z,dist] of [[0,130,2],[0,552,2],[2,282,2],[0,282,19]])assert.equal(humusDetailWeight(d,z,dist),0)
 assert(!humusDetailNear(0)&&humusDetailNear(249)&&!humusDetailNear(552))
 assert.equal(HUMUS_SIZE,384)
})
test('humus bake is optional and mounted into a reserved enhanced material slice',()=>{
 const src=readFileSync(new URL('../yakushima-walk/materials.js',import.meta.url),'utf8')
 assert.match(src,/reserve\(tile,LAYERS\+1\)/)
 assert.match(src,/humus-original\.webp/)
 assert.match(src,/gl\.texSubImage3D\(target,0,0,0,LAYERS/)
 const renderer=readFileSync(new URL('../yakushima-walk/renderer.js',import.meta.url),'utf8')
 assert.match(renderer,/if\(humusDetailNear\(z\)\)humusReady\(\)/)
 const shader=readFileSync(new URL('../yakushima-walk/shaders.js',import.meta.url),'utf8')
 assert.match(shader,/if\(humusMix>\.002&&dist<15\./)
 const bytes=readFileSync(new URL('../yakushima-walk/materials/humus-original.webp',import.meta.url))
 assert.equal(bytes.toString('ascii',8,12),'WEBP');assert(bytes.length<230000,bytes.length)
})
