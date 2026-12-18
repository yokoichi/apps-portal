import assert from 'node:assert/strict'
import {test} from 'node:test'
import {tuneDisplay,fullSampleSurface} from '../yakushima-walk/display-budget.js'

test('unthrottled movement retains resolution and a short hitch has no effect',()=>{
 assert.equal(tuneDisplay(1,0,55,0,2,true).scale,1)
 assert.equal(tuneDisplay(1,0,55,4,8,true).scale,1)
 assert.equal(tuneDisplay(1,0,55,4,45,false).scale,1)
})
test('reduce Retina pixel pressure on a sustained half-rate and keep mesh detail',()=>{
 const soft=tuneDisplay(1,0,55,5,42,true)
 assert(soft.scale>.86&&soft.scale<.91)
 const heavy=tuneDisplay(.61,0,55,23,45,true)
 assert.equal(heavy.scale,.58)
})
test('wait on two clean windows before recovery without MSAA changing mid-tier',()=>{
 const one=tuneDisplay(.88,0,55,0,0,true)
 assert.equal(one.scale,.88);assert.equal(one.settled,1)
 const two=tuneDisplay(one.scale,one.settled,55,0,1,true)
 assert(two.scale>.88&&two.scale<.95)
 assert.equal(fullSampleSurface(1280,800,false,two.scale),false)
 assert.equal(fullSampleSurface(1280,800,false,1),true)
 assert.equal(fullSampleSurface(1778,1114,false,1),false)
 assert.equal(fullSampleSurface(659,1419,true,1),false)
})
