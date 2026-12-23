import test from 'node:test'
import assert from 'node:assert/strict'
import {cedarGrowthWarp} from '../yakushima-walk/cedar-bark-fissures.js'
import {readFileSync} from 'node:fs'
test('longitudinal trunk ridges vary with height but preserve foot and leader anchors',()=>{
 const all=[]
 for(let j=0;j<16;j++){
  assert.equal(cedarGrowthWarp(j,0,7,8.21),1)
  assert.equal(cedarGrowthWarp(j,6,7,8.21),1)
  for(let k=1;k<6;k++)all.push(cedarGrowthWarp(j,k,7,8.21))
 }
 assert(Math.min(...all)>.90&&Math.max(...all)<1.10)
 assert(Math.max(...all)-Math.min(...all)>.12)
 const source=readFileSync(new URL('../yakushima-walk/world.js',import.meta.url),'utf8')
 assert.match(source,/cedarGrowthWarp\(j,k,points\.length,offset\)/)
})
