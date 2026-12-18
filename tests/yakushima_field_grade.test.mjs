import assert from 'node:assert/strict'
import test from 'node:test'
import {fieldCurve,fieldGrade} from '../yakushima-walk/field-grade.js'
test('forest luminance grading opens midlights without clipping sky or coloring neutral material strongly',()=>{
 let prev=-1
 for(let i=0;i<=1000;i++){
  const y=fieldCurve(i/1000)
  assert.ok(y>=prev&&y<=1)
  prev=y
 }
 assert.ok(fieldCurve(.115)<.115)
 assert.ok(fieldCurve(.32)>.49)
 const grey=fieldGrade([.18,.18,.18],.7,.005)
 assert.equal(grey[0],grey[2])
 const leaves=fieldGrade([.13,.19,.10],.7,.38)
 assert.ok(leaves[1]>.22&&leaves[0]<leaves[1])
 assert.ok(leaves.every(v=>v>=0&&v<=1))
})
