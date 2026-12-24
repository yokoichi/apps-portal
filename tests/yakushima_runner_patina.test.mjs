import test from 'node:test';import assert from 'node:assert/strict'
import {runnerPatina,runnerPatinaWeight} from '../yakushima-walk/runner-patina.js'
test('The exposed near-tread root patches darken unevenly in the humid glade without recoloring moss, water or the upper forest',()=>{
 assert(runnerPatinaWeight(293,.82,3,.83,.08)>.8)
 assert.equal(runnerPatinaWeight(130,.82,3,.83,.08),0)
 assert.equal(runnerPatinaWeight(293,4,3,.83,.08),0)
 assert.equal(runnerPatinaWeight(293,.82,18,.83,.08),0)
 assert.equal(runnerPatinaWeight(293,.82,3,.83,1),0)
 const wet=runnerPatina(.26,.22,.42),worn=runnerPatina(.74,.81,.72)
 assert(wet[0]<worn[0]&&wet[1]<worn[1]);assert(wet[0]<wet[1]&&wet[1]<wet[2])
})
