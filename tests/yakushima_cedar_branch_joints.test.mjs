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
test('the four audited route tiles retain all non-branch material vertices byte for byte when changing only cedar branch insertion',()=>{
 const hashNonBranch=({vertices:v})=>{
  const h=createHash('sha256')
  for(let j=0;j<v.length;j+=10)if(v[j+6]!==14)h.update(Buffer.from(v.buffer,v.byteOffset+j*4,40))
  return h.digest('hex')
 }
 // Comparing paired actual meshes instead of an old whole-scene hash
 // continues to test the same precise guarantee as other art improves.
 for(const i of [2,6,11,20]){
  const fixed=chunk(i),old=chunk(i,null,null,null,(axis,origin)=>origin)
  assert.equal(hashNonBranch(fixed),hashNonBranch(old),'tile '+i)
 }
})
