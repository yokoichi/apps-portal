import test from 'node:test'
import assert from 'node:assert/strict'
import {cloudLobeEnvelope} from '../yakushima-walk/cloud-lobes.js'
test('overlapping cumulus billows remain bounded by the existing cloud volume, maintain core and vary their rim',()=>{
 let samples=[],diff=0
 for(let i=-10;i<=10;i++)for(let j=-10;j<=10;j++)for(let k=-10;k<=10;k++){
  const p=[i*.1,j*.1,k*.1],original=1-p.reduce((a,v)=>a+v*v,0)
  const shaped=cloudLobeEnvelope(p,.68)
  assert.ok(shaped<=original+1e-12)
  if(original>0.3&&shaped>0.19)samples.push(shaped)
  if(original>0.05&&original<0.3&&Math.abs(shaped-original)>.08)diff++
 }
 assert.ok(samples.length>800)
 assert.ok(diff>300)
 assert.ok(cloudLobeEnvelope([0,0,0],.26)>.58)
})
