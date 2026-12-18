import assert from 'node:assert/strict'
import test from 'node:test'
import {silhouetteResolve} from '../yakushima-walk/silhouette.js'
test('resolve softens strong sky and foliage boundaries without smearing texture detail',()=>{
 const flat=silhouetteResolve(.44,.45,.45,.44,.46,5,5.05,5.04,5,5.07)
 assert.equal(flat.mix,0)
 const bark=silhouetteResolve(.4,.56,.42,.32,.40,4,4.00,4.05,4.03,4.00)
 const sky=silhouetteResolve(.4,.69,.406,.15,.39,4,25,4.13,4.03,4.01)
 assert.ok(sky.mix>.26&&sky.mix>bark.mix*1.8)
 assert.ok(sky.mix<=.52)
 assert.ok(Math.abs(sky.direction[0])<Math.abs(sky.direction[1]))
})
