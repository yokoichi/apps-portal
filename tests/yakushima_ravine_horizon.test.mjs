import test from 'node:test'
import assert from 'node:assert/strict'
import {ravineHorizon} from '../yakushima-walk/canopy-sky-gap.js'
test('low ravine skylight neutralizes the mint horizon without changing canopy interior or summit',()=>{
 const old=[.66,.8,.71]
 const val=ravineHorizon(old,.07,.12,.85,0)
 assert(val[2]/val[1]>old[2]/old[1]&&val[1]<old[1])
 assert.deepEqual(ravineHorizon(old,.67,.12,.85,0),old)
 assert.deepEqual(ravineHorizon(old,.07,.12,.85,1),old)
 assert.deepEqual(ravineHorizon(old,.07,.12,0,0),old)
})
