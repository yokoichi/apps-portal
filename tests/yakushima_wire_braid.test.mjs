import test from 'node:test'
import assert from 'node:assert/strict'
import {wireBraidProfile,wireWeathering} from '../yakushima-walk/bridge-wire-finish.js'
import {readFileSync} from 'node:fs'
test('a braided strand has its narrow groove between, not on, the convex lobes',()=>{
 const crown=wireBraidProfile(0),seam=wireBraidProfile(.5)
 assert.ok(crown.roll>.99&&crown.trench<.01)
 assert.ok(seam.roll<.01&&seam.trench>.99)
 assert.deepEqual(wireBraidProfile(1),crown)
})
test('the bridge cable renderer uses the braid profile, not simultaneous highlight and seam',()=>{
 const source=readFileSync(new URL('../yakushima-walk/shaders.js',import.meta.url),'utf8')
 assert.match(source,/wireBraidProfile\(strand\)/)
 assert.doesNotMatch(source,/abs\(fract\(strand\+\.50\)-\.5\)/)
})

test('patina occupies the groove, not the exposed strand crown',()=>{
 assert(wireWeathering(1/12,0,.5,.8,.8)>wireWeathering(0,0,.5,.8,.8))
})
