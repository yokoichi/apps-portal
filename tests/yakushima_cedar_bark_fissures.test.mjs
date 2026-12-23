import test from 'node:test'
import assert from 'node:assert/strict'
import {cedarBarkFinish,cedarBarkGLSL} from '../yakushima-walk/cedar-bark-fissures.js'
test('longitudinal dry bark fissures contrast with raised flakes but stay off living moss',()=>{
 const crack=cedarBarkFinish(.51,.78,.68,.64,0,.1,5)
 const ridge=cedarBarkFinish(.81,.77,.62,.68,0,.1,5)
 assert.ok(crack[0]>.4&&ridge[0]<.1)
 assert.ok(ridge[1]>.35)
 assert.ok(cedarBarkFinish(.51,.78,.68,.64,.9,.1,5)[0]<.1)
 assert.ok(cedarBarkFinish(.51,.78,.68,.64,0,.9,5)[0]<.2)
 assert.deepEqual(cedarBarkFinish(.51,.78,.68,.64,0,.1,40),[0,0,0])
 assert.match(cedarBarkGLSL,/vec3 cedarBarkFinish/)
})
