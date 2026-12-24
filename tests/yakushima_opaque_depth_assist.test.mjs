import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {opaquePreFragment} from '../yakushima-walk/shaders.js'
const source=readFileSync(new URL('../yakushima-walk/renderer.js',import.meta.url),'utf8')
test('Conservative assist excludes every alpha-cutout, dithered and water kind',()=>{
 for(const kind of [5,6,13,25,40,28,56,57,4,24,27,75])assert.match(opaquePreFragment,new RegExp('kind=='+kind+'(?![0-9])'))
 assert.match(opaquePreFragment,/kind>=18&&kind<=23/)
 assert.match(opaquePreFragment,/discard;/)
})
test('Depth assist only starts after the entrance, is high-tier desktop only, excludes photographs, and restores the original opaque submission',()=>{
 assert.match(source,/!opaquePreQueued&&!phone&&z>211&&z<410/)
 assert.match(source,/!low&&z>240&&z<410&&!view.capture/)
 assert.match(source,/gl\.colorMask\(false,false,false,false\)/)
 assert.match(source,/gl\.polygonOffset\(0,2\)/)
 assert.match(source,/submitOpaque\(opaquePre,false\)/)
 assert.match(source,/gl\.disable\(gl\.POLYGON_OFFSET_FILL\);gl\.colorMask\(true,true,true,true\)/)
 assert.match(source,/submitOpaque\(terrain,true\)/)
 assert.match(source,/if\(collectWater&&m\.water&&visibleBounds/)
})
