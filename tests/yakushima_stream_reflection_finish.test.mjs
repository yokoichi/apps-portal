import test from 'node:test'
import assert from 'node:assert/strict'
import {streamReflectionFinish} from '../yakushima-walk/stream-reflection-finish.js'
test('calm pockets preserve finer reflections and energetic water softens them without altering Fresnel',()=>{
 const still=streamReflectionFinish(.045,.04,.78,.035,5,1)
 const rapid=streamReflectionFinish(.64,.64,0,.20,5,1)
 assert.ok(still[0]<1.5&&rapid[0]>2.8)
 assert.ok(still[1]>rapid[1])
 assert.ok(still[2]>96&&rapid[2]<80)
 assert.deepEqual(streamReflectionFinish(.5,.5,0,.2,40,1),[1.5,1,96])
 assert.deepEqual(streamReflectionFinish(.5,.5,0,.2,3,0),[1.5,1,96])
 for(let i=0;i<100;i++){
   const a=streamReflectionFinish(i/100,i/100,0,i/100,8,1)
   assert.ok(a[0]>=.65&&a[0]<=4.1&&a[1]>=.42&&a[1]<=1&&a[2]>=46&&a[2]<=148)
 }
})
