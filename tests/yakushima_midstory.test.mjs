import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {placeMidstory,decodeMidstory,sites,midstoryNear} from '../yakushima-walk/midstory.js'
import {path,limit} from '../yakushima-walk/trail.js'
import {groundY,wetBank} from '../yakushima-walk/world.js'

test('original forest saplings are fully rooted and never intrude into the path or the ford',async()=>{
  const file=await readFile(new URL('../yakushima-walk/flora/midstory.ykm',import.meta.url))
  const bytes=Uint8Array.from(file).buffer
  assert.ok(file.byteLength<220000)
  const data=decodeMidstory(bytes)
  assert.equal(data.length,3)
  assert.throws(()=>decodeMidstory(bytes.slice(0,-3)))
  assert.ok(sites.length>=15)
  assert.ok(!midstoryNear(0)&&!midstoryNear(552))
  for(const site of sites){
    const {vertices,indices}=placeMidstory(data,site,groundY)
    assert.ok(indices.length>600 && indices.length<15000)
    let root=0,high=0
    for(let i=0;i<vertices.length;i+=10){
      const [x,y,z,,,,kind]=vertices.subarray(i,i+7)
      const d=x-path(z),h=y-groundY(x,z)
      assert.ok(Math.abs(d)>limit(z)+.52,{cause:{z,d}})
      assert.ok(!wetBank(d,z,.15))
      if(kind===42&&h<-.055)root++
      if(kind===54&&h>2)high++
    }
    assert.ok(root>=8 && high>=40,JSON.stringify({site,root,high}))
  }
})
