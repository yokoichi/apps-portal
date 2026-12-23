import test from 'node:test'
import assert from 'node:assert/strict'
import {ravineCrownPose} from '../yakushima-walk/ravine-depth-canopy.js'
import {readFileSync} from 'node:fs'

test('upper existing fans grow along the leader with alternate angles, not from one horizontal band',()=>{
 const lower=[0,8,0],tip=[.1,10,.1]
 const a=Array.from({length:7},(_,i)=>ravineCrownPose(lower,tip,i,7,2.1,1.8,.02))
 assert(a.every(p=>p.anchor[1]>=8&&p.anchor[1]<10))
 assert(a.at(-1).anchor[1]>9.48)
 assert(a[0].length>a.at(-1).length)
 assert(a.some(p=>p.rise<-.5)&&a.some(p=>p.rise>.7))
 for(const file of ['world.js','forest-sides.js'])assert.match(readFileSync(new URL('../yakushima-walk/'+file,import.meta.url),'utf8'),/ravineCrownPose\(/)
})
