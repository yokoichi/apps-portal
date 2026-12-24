import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {mossBoughSites,unpackMossBoughs,placeMossBough,mossBoughNear} from '../yakushima-walk/moss-bough.js'
import * as pendant from '../yakushima-walk/pendant-moss.js'
import {path,floor,limit} from '../yakushima-walk/trail.js'
import {groundY} from '../yakushima-walk/world.js'
test('optional original Blender pendant moss grows from visible real bough undersides, preserves original asset and corridor',async()=>{
 const b=readFileSync(new URL('../yakushima-walk/flora/moss-boughs.ykz',import.meta.url))
 const p=await unpackMossBoughs(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)),data=pendant.decodePendantMoss()[0]
 assert.equal(data.vertices.length/10,4384);assert.equal(data.indices.length/3,3264)
 assert(!mossBoughNear(0));let count=0
 for(const site of mossBoughSites){
    delete p.pendant;const original=placeMossBough(p,site,groundY)
    p.pendant=pendant;const dressed=placeMossBough(p,site,groundY)
    assert.deepEqual(dressed.vertices.subarray(0,original.vertices.length),original.vertices)
    assert.deepEqual(dressed.indices.subarray(0,original.indices.length),original.indices)
    assert(dressed.pendants.length<=11)
    count+=dressed.pendants.length
    for(let i=original.vertices.length;i<dressed.vertices.length;i+=10){
      const [x,y,z]=dressed.vertices.subarray(i,i+3)
      assert([51,88].includes(dressed.vertices[i+6]))
      assert(Math.abs(Math.hypot(...dressed.vertices.subarray(i+3,i+6))-1)<1e-5)
      assert(y>groundY(x,z)+.84)
      assert(Math.abs(x-path(z))>limit(z)+.28||y>floor(z)+2.46)
    }
 }
 assert.equal(count,13)
})
