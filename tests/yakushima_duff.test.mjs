import assert from 'node:assert/strict'
import test from 'node:test'
import {duffTile,DUFF_SPAN} from '../yakushima-walk/forest-duff.js'
import {groundY,wetBank} from '../yakushima-walk/world.js'
import {path,limit} from '../yakushima-walk/trail.js'

test('forest-floor blades lie on the drawn grade in bounded near-detail tiles',()=>{
  assert.equal(duffTile(0,false).indices.length,0)
  assert.equal(duffTile(55,false).indices.length,0)
  for(const i of [10,13,18,23,27,29,31,38,47,51]){
    const full=duffTile(i,false),lite=duffTile(i,true)
    assert.deepEqual(full,duffTile(i,false))
    assert.ok(full.indices.length>lite.indices.length)
    assert.ok(full.indices.length/3<4300)
    for(let j=0;j<full.vertices.length;j+=10){
      const [x,y,z,,,,kind]=full.vertices.subarray(j,j+7)
      const side=x-path(z)
      assert.ok(kind===56||kind===57)
      assert.ok(!wetBank(side,z,.075))
      assert.ok(Math.abs(side)>limit(z)+.18)
      assert.ok(y-groundY(x,z)>.003&&y-groundY(x,z)<.165)
      assert.ok(z>DUFF_SPAN*i-.16&&z<DUFF_SPAN*(i+1)+.16)
    }
  }
})
