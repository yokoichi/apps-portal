import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {groundY,wetBank} from '../yakushima-walk/world.js'
import {path,limit} from '../yakushima-walk/trail.js'
import {unpackUnderstory, placeUnderstory, understorySites, understoryNear} from '../yakushima-walk/understory.js'
test('Blender understory is bounded and cannot alter the startup or summit', async()=>{
  assert.equal(understoryNear(0),false)
  assert.equal(understoryNear(552),false)
  const file = await readFile(new URL('../yakushima-walk/flora/understory.yku',import.meta.url))
  assert.ok(file.byteLength < 190000)
  const bytes=Uint8Array.from(file).buffer, pack=unpackUnderstory(bytes)
  assert.equal(pack.length,3)
  assert.throws(()=>unpackUnderstory(bytes.slice(0,-2)))
  assert.ok(pack.every(p=>p.indices.length/3<3400))
})
test('each plant has a rooted base, clearance, and dry placement',async()=>{
  const file=await readFile(new URL('../yakushima-walk/flora/understory.yku',import.meta.url))
  const pack=unpackUnderstory(Uint8Array.from(file).buffer)
  assert.ok(understorySites.length>=16)
  for(const site of understorySites) {
    assert.ok(understoryNear(site.z))
    const {vertices,indices}=placeUnderstory(pack,site,groundY)
    let contacts=0,tips=0
    for(let k=0;k<vertices.length;k+=10) {
      const [x,y,z]=vertices.subarray(k,k+3)
      const d=x-path(z)
      assert.ok(Math.abs(d)>limit(z)+.24,JSON.stringify({z,d}))
      assert.ok(!wetBank(d,z,.09),JSON.stringify({z,d}))
      const rel=y-groundY(x,z)
      if(rel<-.025)contacts++
      if(rel>.20)tips++
    }
    assert.ok(contacts>=6&&tips>60)
    assert.ok(indices.length%3===0 && indices.length>240)
  }
})
