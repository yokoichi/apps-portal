import assert from 'node:assert/strict'
import test from 'node:test'
import {ridgeWindow,ridgeWindows} from '../yakushima-walk/ridge-light.js'
test('a bright passage picks out connected ridges, leaving the summit foreground and far skyline independent',()=>{
 assert.equal(ridgeWindow(0,552,0),0)
 assert.ok(ridgeWindow(0,2200,1600)<.09)
 for(const [x,z,rx,rz,k] of ridgeWindows){
  assert.ok(ridgeWindow(x,z,365)>k*.86)
  assert.ok(ridgeWindow(x+rx*7,z+rz*7,365)<k*.39)
 }
})
