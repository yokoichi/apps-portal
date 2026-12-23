import test from 'node:test'
import assert from 'node:assert/strict'
import {crownSurfaceScale,crownRimTone} from '../yakushima-walk/summit-canopy-relief.js'
import {readFileSync} from 'node:fs'
test('individual crowns use much finer canopy relief than the surrounding DEM and recede by distance',()=>{
 assert(crownSurfaceScale(30)>.25)
 assert(crownSurfaceScale(90)<crownSurfaceScale(30))
 assert(crownSurfaceScale(200)<.15)
})
test('grounded crown fringes blend into the terrain rather than appearing as dark geometric chips',()=>{
 const root=crownRimTone(0),apex=crownRimTone(1)
 assert(root.every(x=>x>.83&&x<1.01))
 assert(apex.every(x=>x>=1&&x<1.15))
 assert(crownRimTone(.4)[1]>root[1])
 const s=readFileSync(new URL('../yakushima-walk/shaders.js',import.meta.url),'utf8')
 assert.match(s,/crownSurfaceScale\(dist\)/)
 assert.match(s,/crownRimTone\(shoulder\)/)
})
