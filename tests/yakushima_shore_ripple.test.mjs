import test from 'node:test'
import assert from 'node:assert/strict'
import {shorelineWeight} from '../yakushima-walk/ripple-field.js'
test('only moving shallow current in a sheared edge produces a visible gravel wake',()=>{
 assert.equal(shorelineWeight(0,.69,.42,.5),0)
 assert.equal(shorelineWeight(.43,.91,.85,.74),0)
 assert.equal(shorelineWeight(.048,.06,.85,.52),0)
 assert.equal(shorelineWeight(.048,.69,.04,.52),0)
 const cut=shorelineWeight(.064,.69,.58,.52)
 assert.ok(cut>.63&&cut<.98)
 assert.ok(shorelineWeight(.09,.42,.31,.5)>shorelineWeight(.19,.42,.31,.5))
})
