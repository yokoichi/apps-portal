import assert from 'node:assert/strict'
import test from 'node:test'
import {broadleafCrown} from '../yakushima-walk/broadleaf-crown.js'

test('the evergreen crown has a continuous stem and irregular broad, attached leaves',()=>{
 const model=broadleafCrown(798152),{stem,axes}=model
 assert.deepEqual(broadleafCrown(798152),model)
 assert.equal(stem.length,19)
 assert.ok(stem[0][1]<.025&&stem.at(-1)[1]>.96)
 assert.equal(axes.length,22)
 assert.ok(new Set(axes.map(x=>x.leaves.length)).size>=3)
 for(const {a,b,c,leaves} of axes){
  assert.ok(Math.abs(c[0]-a[0])>.08)
  for(const {root,tip,width,kink,u} of leaves){
   assert.equal(root[0],(1-u)**2*a[0]+2*(1-u)*u*b[0]+u*u*c[0])
   assert.equal(root[1],(1-u)**2*a[1]+2*(1-u)*u*b[1]+u*u*c[1])
   assert.ok(root.concat(tip).every(q=>q>.007&&q<.993))
   assert.ok(width>.16&&width<.42)
   assert.ok(Math.abs(kink)<.32)
  }
 }
})
