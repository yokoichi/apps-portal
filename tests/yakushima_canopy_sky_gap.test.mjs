import assert from 'node:assert/strict'
import test from 'node:test'
import {canopySkyGap} from '../yakushima-walk/canopy-sky-gap.js'
test('high openings reveal blue overcast and thin warm clouds while preserving the low forest horizon',()=>{
 const base=[.53,.69,.65]
 assert.deepEqual(canopySkyGap(base,-.14,0,.8),base)
 assert.deepEqual(canopySkyGap(base,.03,0,.8),base)
 const clear=canopySkyGap(base,.66,0,0),cloud=canopySkyGap(base,.66,0,1)
 assert.ok(clear[2]>clear[1]&&clear[1]>clear[0])
 assert.ok(cloud[0]>clear[0]&&cloud[1]>clear[1])
 const forest=canopySkyGap(base,.66,1,0)
 assert.ok(Math.abs(forest[0]-base[0])<Math.abs(clear[0]-base[0]))
 assert.ok(Math.abs(forest[2]-base[2])<Math.abs(clear[2]-base[2]))
 for(let i=0;i<100;i++)assert(canopySkyGap(base,i*.01,.4,.6).every(v=>v>=0&&v<=1))
})
