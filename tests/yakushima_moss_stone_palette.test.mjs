import test from 'node:test'
import assert from 'node:assert/strict'
import {soilStainedStone} from '../yakushima-walk/moss-stone-palette.js'
test('weathered soil staining varies by stone with stronger contact and retained pale quartz',()=>{
 for(let n=0;n<60;n++){
  const v=soilStainedStone(n*.39,1),b=soilStainedStone(n*.39,-1)
  assert(v>=.82&&v<=1)
  assert(b>=.67&&b<v)
 }
 assert(Math.max(...Array.from({length:60},(_,n)=>soilStainedStone(n*.39,1)))>.96)
 assert(Math.min(...Array.from({length:60},(_,n)=>soilStainedStone(n*.39,1)))<.86)
})
