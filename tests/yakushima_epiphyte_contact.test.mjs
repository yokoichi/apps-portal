import test from 'node:test'
import assert from 'node:assert/strict'
import {Mesh,rockTopAt,groundY} from '../yakushima-walk/world.js'
import {path} from '../yakushima-walk/trail.js'
test('rock-host fern seat is the actual top of the generated triangles, not a guessed radius',()=>{
 const z=291.35,x=path(z)+2.43,g=groundY(x,z),m=new Mesh(61)
 m.rock([x,g-.06,z],.51,.34,.44,1,.86,8,.63)
 const actual=rockTopAt(m,0,m.m,x,z)
 assert(Number.isFinite(actual))
 assert(actual>g+.05)
 assert(actual<g+.37)
 const seat=Math.max(g,actual)-.024
 assert(Math.abs(seat-actual)<.025)
})
