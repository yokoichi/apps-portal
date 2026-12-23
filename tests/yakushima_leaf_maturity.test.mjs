import test from 'node:test'
import assert from 'node:assert/strict'
import {leafMaturity} from '../yakushima-walk/tree-leaf-tissue.js'
import {readFileSync} from 'node:fs'
test('mature waxy leaves differ consistently from a new flush on existing leaf instances',()=>{
 const old=leafMaturity(.57,.5,.5),young=leafMaturity(.95,.5,.5)
 assert(old[0]<.86&&old[1]<.96&&old[2]<1)
 assert(young[0]>old[0]+.24&&young[1]>old[1]+.15)
 // Fine tissue may vary but must not make the mature leaf brighter than new growth.
 assert(leafMaturity(.57,.87,.9)[1]<leafMaturity(.95,.15,.1)[1])
 const source=readFileSync(new URL('../yakushima-walk/shaders.js',import.meta.url),'utf8')
 assert.match(source,/base\*=leafMaturity\(lightness,fine\.b,coarse\)/)
})
