import test from 'node:test'
import assert from 'node:assert/strict'
import {leafVeinCoordinate} from '../yakushima-walk/tree-leaf-tissue.js'
import {readFileSync} from 'node:fs'
test('curved lateral veins follow the longitudinal blade and diverge toward the margin',()=>{
 const a=leafVeinCoordinate(.5,.37),b=leafVeinCoordinate(.75,.37),c=leafVeinCoordinate(.98,.37)
 assert(a>b&&b>c)
 assert(Math.abs(leafVeinCoordinate(.26,.37)-leafVeinCoordinate(.74,.37))<.20)
 assert(leafVeinCoordinate(.76,.75)>leafVeinCoordinate(.76,.37)+2)
 const source=readFileSync(new URL('../yakushima-walk/shaders.js',import.meta.url),'utf8')
 assert.match(source,/leafVeinFinish\(uv,dist/)
})
