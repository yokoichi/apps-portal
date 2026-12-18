import assert from 'node:assert/strict'
import test from 'node:test'
import {bedLightWeight,CAUSTIC_NEAR,CAUSTIC_FAR} from '../yakushima-walk/bed-light.js'
test('sunlit shallow-interval caustics disappear at dry banks, deep beds and hidden rays',()=>{
 const yes=bedLightWeight(.29,.94,2,.02)
 assert.ok(yes>.8)
 for (const no of [
   bedLightWeight(0,.94,2,.02),bedLightWeight(.29,0,2,.02),
   bedLightWeight(.29,.94,CAUSTIC_FAR+1,.02),bedLightWeight(1.4,.94,2,.02),
   bedLightWeight(.29,.94,2,1)
 ]) assert.ok(no<.22)
 assert.ok(CAUSTIC_NEAR>=4&&CAUSTIC_FAR<=20)
})
