import test from 'node:test'
import assert from 'node:assert/strict'
import {fordStepContour} from '../yakushima-walk/ford-step-profile.js'
import {readFileSync} from 'node:fs'
test('ford rock shoulders vary gently, original lower seating and crossing crowns remain exact',()=>{
 const args={x:0,y:6.12,z:133,rx:.9,ry:.48,rz:.55,f:0,t:1,a:0,seed:2}
 for(const f of [-1,-.35,1]){
  assert.deepEqual(fordStepContour(.53,6.48,133.2,{...args,f}),[.53,6.48,133.2])
 }
 let max=0,difference=0
 for(let j=0;j<30;j++){
  const p=fordStepContour(.52,6.48,133.2,{...args,f:.55,t:.72,a:j*.31})
  const d=Math.hypot(p[0]-.52,p[1]-6.48,p[2]-133.2)
  max=Math.max(max,d);difference+=d
 }
 assert.ok(difference>.40&&max<.12)
})
test('only the old ford outcrop stepping stones receive the new profile',()=>{
 const w=readFileSync(new URL('../yakushima-walk/world.js',import.meta.url),'utf8')
 assert.match(w,/k%3===0\?\.46:\.13,'ford-step'/)
 assert.match(w,/seat==='ford-step'\)\{/)
})
