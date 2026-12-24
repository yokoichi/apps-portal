import test from 'node:test'
import assert from 'node:assert/strict'
import {mossAgeWeight,mossAgeTint} from '../yakushima-walk/moss-colony-age.js'
test('distinct moss pigment is limited to nearby mature mats, with cool shaded and olive exposed growth',()=>{
 assert.equal(mossAgeWeight(140,1,1),0)
 assert.equal(mossAgeWeight(290,20,1),0)
 assert.equal(mossAgeWeight(290,1,.3),0)
 assert.equal(mossAgeWeight(290,1,1),1)
 const dark=mossAgeTint(.25,.45,.8,.2),lit=mossAgeTint(.87,.73,.25,.9)
 assert(lit[0]>dark[0]+.10&&lit[2]<dark[2]-.06)
})
