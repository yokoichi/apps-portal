import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
test('the additional wax and tissue fields stay in the delayed shared atlas',async()=>{
 const bytes=await readFile(new URL('../yakushima-walk/flora/evergreen-cuticle.webp',import.meta.url))
 assert(bytes.length<260_000)
 assert.equal(bytes.toString('ascii',8,16),'WEBPVP8L')
 const shape=bytes.readUInt32LE(21)
 assert.deepEqual([(shape&16383)+1,((shape>>>14)&16383)+1],[512,256])
 const renderer=await readFile(new URL('../yakushima-walk/renderer.js',import.meta.url),'utf8')
 assert(renderer.includes('loadLeafAtlas()'))
 assert.match(renderer,/if\(floraNear\(z\)\)\{floraReady\(\);cuticleReady\(\)\}/)
})

test('the authored tissue and wax pass stays within the narrow optional texture budget',async()=>{
 const root=new URL('../yakushima-walk/',import.meta.url)
 const source=await readFile(new URL('source/bake_evergreen_blades.py',root),'utf8')
 const renderer=await readFile(new URL('renderer.js',root),'utf8')
 const shader=await readFile(new URL('shaders.js',root),'utf8')
 const bytes=await readFile(new URL('flora/evergreen-cuticle.webp',root))
 assert.match(source,/cell_relief/)
 assert.match(source,/reticulation/)
 assert.match(renderer,/evergreen-cuticle\.webp\?v=20261220\.1/)
 assert.match(shader,/surfaceReliefScale/)
 assert.ok(bytes.length<95_000)
})
