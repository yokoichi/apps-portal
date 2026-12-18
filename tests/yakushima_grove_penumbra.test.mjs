import assert from 'node:assert/strict'
import {test} from 'node:test'
import {grovePenumbra,groveFloorBounce} from '../yakushima-walk/grove-penumbra.js'

test('soft dapple is contained at the grove floor, preserving leaves, cliffs and other scenes',()=>{
  for(const z of [0,69,129,262,322,419,552])assert.equal(grovePenumbra(z,0,1),0)
  assert.equal(grovePenumbra(282,0,.023),0)
  assert.equal(grovePenumbra(282,0,1,false),0)
  assert.equal(grovePenumbra(282,7.1,1),0)
  assert.equal(grovePenumbra(282,0,1),1)
  assert.ok(grovePenumbra(283,4.40,.78)>.2&&grovePenumbra(283,4.40,.78)<.85)
})
test('the softer floor bounce comes in a few separated landscape patches',()=>{
  assert.ok(groveFloorBounce(-.54,285.48)>.93)
  assert.ok(groveFloorBounce(.59,298.26)>.64)
  assert.ok(groveFloorBounce(0,291.8)<.11)
  assert.ok(groveFloorBounce(9.2,285.5)<.015)
  assert.ok(groveFloorBounce(0,552)<1e-6)
})
