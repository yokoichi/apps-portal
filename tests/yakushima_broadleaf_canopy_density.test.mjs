import assert from 'node:assert/strict'
import test from 'node:test'
import {broadleafCrown} from '../yakushima-walk/broadleaf-crown.js'
test('fuller crown adds variation to blades without disconnecting their stem or removing gaps',()=>{
 const old=broadleafCrown(798152,0),lush=broadleafCrown(798152,1)
 assert.deepEqual(old.stem,lush.stem)
 assert.equal(old.axes.length,lush.axes.length)
 let area0=0,area1=0
 for(let i=0;i<old.axes.length;i++){
  const a=old.axes[i],b=lush.axes[i]
  assert.deepEqual([a.a,a.b,a.c],[b.a,b.b,b.c])
  assert.equal(a.leaves.length,b.leaves.length)
  for(let j=0;j<a.leaves.length;j++){
   const q=a.leaves[j],r=b.leaves[j]
   assert.deepEqual(q.root,r.root)
   assert.ok(r.tip.every(x=>x>.01&&x<.991))
   const l=v=>Math.hypot(v.tip[0]-v.root[0],v.tip[1]-v.root[1])
   area0+=l(q)**2*q.width;area1+=l(r)**2*r.width
  }
 }
 assert.ok(area1/area0>1.28&&area1/area0<1.85)
 assert.deepEqual(lush,broadleafCrown(798152,1))
})
