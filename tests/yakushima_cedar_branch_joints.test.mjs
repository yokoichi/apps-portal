import test from 'node:test'
import assert from 'node:assert/strict'
import {nearBranchOrigin,branchAxisAt} from '../yakushima-walk/cedar-branch-joints.js'
test('branch attachments return to the actual leaning tree cross-section rather than retaining the old knot X/Z at a different height',()=>{
 const axis=[[0,0,0],[.1,1,.08],[.65,4,.2],[1.6,8,.6],[2.3,12,1.2]]
 const old=[axis[2][0],6.4,axis[2][2]],actual=branchAxisAt(axis,6.4)
 assert(Math.hypot(old[0]-actual[0],old[2]-actual[2])>.55)
 const active=nearBranchOrigin(axis,old,true,289,-3.4,.48)
 assert.deepEqual(active,actual)
 assert.deepEqual(nearBranchOrigin(axis,old,false,289,-3.4,.48),old)
 assert.deepEqual(nearBranchOrigin(axis,old,true,8,-3.4,.48),old)
 assert.deepEqual(nearBranchOrigin(axis,old,true,289,-12,.48),old)
})
import {chunk} from '../yakushima-walk/world.js'
import {createHash} from 'node:crypto'
test('the four audited route tiles retain all non-branch material vertices byte for byte',()=>{
 const expected=[
 [2,'f2fd9713f309c8f3f44df05fc781807f5ba09bcfffd421830d3067db773327f4'],
 [6,'bef7ca1d82eb2bbaf9fee9c857987e92277b34181650dfad162afc33cdea3425'],
 [11,'7bc19642be9a87cc8ec4813a3cbb90ab97ecaa5572b10beb21b4aa4088d5a76e'],
 [20,'53d933515ff614b250a2a65c738cacc2422fe1dd94aa956b2d043a34203ba783']
 ]
 for(const [i,want] of expected){
  const {vertices:v}=chunk(i),h=createHash('sha256')
  for(let j=0;j<v.length;j+=10)if(v[j+6]!==14)h.update(Buffer.from(v.buffer,v.byteOffset+j*4,40))
  assert.equal(h.digest('hex'),want,'tile '+i)
 }
})
