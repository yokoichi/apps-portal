import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {barkDetailNear,barkDetailWeight,BARK_SIZE} from '../yakushima-walk/bark-detail.js'
test('the optional cedar bark relief is local to old forest, fades at distance and respects moss',()=>{
 assert(!barkDetailNear(0)&&barkDetailNear(245)&&!barkDetailNear(552))
 assert(barkDetailWeight(245,2,.04,.08)>.9)
 assert.equal(barkDetailWeight(245,25,.04,.08),0)
 assert.equal(barkDetailWeight(245,2,.93,.08),0)
 assert.equal(barkDetailWeight(245,2,.04,.99),0)
 assert.equal(BARK_SIZE,384)
})
test('original panel loads lazily into a new enhanced slice without breaking previous six plus humus fallback',()=>{
 const src=readFileSync(new URL('../yakushima-walk/materials.js',import.meta.url),'utf8')
 assert.match(src,/reserve\(tile,LAYERS\+2\)/)
 assert.match(src,/reserve\(tile,LAYERS\+1\)/)
 assert.match(src,/cedar-bark-original\.webp/)
 assert.match(src,/gl\.texSubImage3D\(target,0,0,0,LAYERS\+1/)
 const ren=readFileSync(new URL('../yakushima-walk/renderer.js',import.meta.url),'utf8')
 assert.match(ren,/if\(barkDetailNear\(z\)\)barkReady\(\)/)
 const bytes=readFileSync(new URL('../yakushima-walk/materials/cedar-bark-original.webp',import.meta.url))
 assert.equal(bytes.toString('ascii',8,12),'WEBP');assert(bytes.length<180000,bytes.length)
})
test('the new longitudinal grain uses the actual wood UV frame on horizontal limbs',()=>{
 const src=readFileSync(new URL('../yakushima-walk/shaders.js',import.meta.url),'utf8')
 const area=src.slice(src.indexOf('if(barkMix>.002'),src.indexOf('if(underside',src.indexOf('if(barkMix>.002')))
 assert.match(area,/vec2 grainUV=uv\*scaleBark/)
 assert.match(area,/along=dpdy\*gx.x-dpdx\*gy.x/)
 assert.match(area,/textureGrad\(surfaceRelief/)
 assert.doesNotMatch(area,/p.y\/1.48/)
})
