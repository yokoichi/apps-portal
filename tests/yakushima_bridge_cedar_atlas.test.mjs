import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const f=n=>new URL('../yakushima-walk/'+n,import.meta.url)
test('lazily authored cedar finish falls back when the tenth texture array slice is unavailable',()=>{
 const mat=fs.readFileSync(f('materials.js'),'utf8'),r=fs.readFileSync(f('renderer.js'),'utf8'),s=fs.readFileSync(f('shaders.js'),'utf8')
 assert.match(mat,/reserve\(tile,LAYERS\+4\)/)
 assert.match(mat,/reserve\(tile,LAYERS\+3\);withBoard=false/)
 assert.match(mat,/!boardSlot/)
 assert.match(r,/if\(z>45&&z<94\)boardReady\(\)/)
 assert.match(s,/boardMix>\.002&&kind==29&&p.z>55.&&p.z<89./)
 assert(fs.statSync(f('materials/bridge-cedar-original.webp')).size<180000)
})
