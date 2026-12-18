import test from 'node:test'
import assert from 'node:assert/strict'
import {canopyTile,canopyVisible,forestAllowed,SIDE_SPAN} from '../yakushima-walk/forest-sides.js'
import {chunk,groundY} from '../yakushima-walk/world.js'
import {path,limit} from '../yakushima-walk/trail.js'
test('depth layers are deterministic, rooted beside the trail, and exclude landmark sightlines',()=>{
  let count=0
  for(let i=-1;i<26;i++){
    for(const side of [-1,1]){
      const stems=i>=0&&i<23?chunk(i).stems:[]
      const a=canopyTile(i,side,stems)
      assert.deepEqual(a,canopyTile(i,side,stems))
      if(!a)continue
      assert(a.trees.length>=3)
      assert(a.indices.length/3<=6600)
      for(const {x,y,z,r,layer} of a.trees){
        const d=x-path(z)
        assert.equal(Math.sign(d),side)
        assert(Math.abs(d)-r*1.6 > limit(z)+1.7)
        assert(forestAllowed(d,z))
        assert(y<groundY(x,z))
        assert(layer===0||layer===1||layer===2)
        assert(z>=i*SIDE_SPAN&&z<(i+1)*SIDE_SPAN)
        assert(z<540)
        count++
      }
      for(let k=0;k<a.vertices.length;k+=10){
        for(let v=0;v<3;v++)assert(Math.abs(a.vertices[k+v]-a.bounds[v])<=a.bounds[v+3])
      }
    }
  }
  assert(count>470)
  assert.equal(canopyTile(0,1),null)
  assert.equal(canopyTile(23,-1),null)
})
test('the same tiles are retained on camera edges and rotate with the player',()=>{
  const eye=[0,2,0],up=[0,1,0],right=[1,0,0],forward=[0,0,1]
  const seen=(box,dir=forward,r=right)=>canopyVisible(box,eye,dir,r,up,1,1)
  assert(seen([0,2,7,1,1,1]))
  assert(!seen([0,2,-7,1,1,1]))
  assert(seen([0,2,-7,1,1,1],[0,0,-1],[-1,0,0]))
  assert(seen([8.1,2,7,1,1,1]))
  assert(!seen([12,2,7,1,1,1]))
  assert(!seen([0,15,5,1,1,1]))
  assert(seen([0,8,5,1,1,1]))
})
test('supplemental crowns cast compact shadows from the real foliage geometry',()=>{
  for (const i of [5,11,12,13,18,20]) for (const side of [-1,1]){
    const mesh=canopyTile(i,side,chunk(i).stems)
    if(!mesh)continue
    assert.ok(mesh.shadow.indices.length>0)
    assert.ok(mesh.shadow.indices.length<mesh.indices.length*.36)
    assert.ok(mesh.shadow.indices.length/3<1600)
    const real=new Set(Array.from({length:mesh.vertices.length/10},(_,z)=>z*10).map(z=>
      Array.from(mesh.vertices.subarray(z,z+3)).join(',')))
    for(let i=0;i<mesh.shadow.vertices.length;i+=10){
      assert.ok(real.has(Array.from(mesh.shadow.vertices.subarray(i,i+3)).join(',')))
    }
  }
})
test('nearby hills round the suspension bridge read as forest, keeping the suspended path clear',()=>{
 let count=0
 for(const tile of [2,3])for(const side of [-1,1]){
  const mesh=canopyTile(tile,side,chunk(tile).stems)
  if(!mesh)continue
  for(const q of mesh.trees.filter(q=>q.z>=55&&q.z<=89)){
   assert.ok(Math.abs(q.x-path(q.z))>=9.0)
   count++
  }
 }
 assert.ok(count>=18)
})
