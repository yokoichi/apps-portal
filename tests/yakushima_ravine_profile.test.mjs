import {test} from 'node:test'
import assert from 'node:assert/strict'
import {ravineTerrace} from '../yakushima-walk/ravine-profile.js'
test('dry far-bank terraces do not rewrite the creek bed or the descent',()=>{
 const stream={x:5.80,h:1.36,width:5.17}
 assert.equal(ravineTerrace(11,0,94,stream),11)
 assert.equal(ravineTerrace(11,4.3,94,stream),11)
 assert.equal(ravineTerrace(11,10.97,94,stream),11)
 assert.equal(ravineTerrace(11,13.4,134,stream),11)
 assert.equal(ravineTerrace(11,-13.4,95,stream),11)
 assert(ravineTerrace(11,12.24,94,stream)<9.2)
 assert(ravineTerrace(14,14.98,94,stream)>ravineTerrace(11,12.24,94,stream)+1.8)
 assert.equal(ravineTerrace(8,21,98,stream),8)
})
