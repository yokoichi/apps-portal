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


test('card fallback remains available, and near rill leaves use a bounded Blender mesh tier',async()=>{
  const {decodeFlora}=await import('../yakushima-walk/flora-fit.js')
  const {chunk,STRIDE}=await import('../yakushima-walk/world.js')
  const file=new URL('../yakushima-walk/flora/understory.ylf',import.meta.url)
  const bytes=Uint8Array.from(await readFile(file)).buffer
  const pack=decodeFlora(bytes)
  const counts=(m,kind)=>{
    let n=0
    for(let i=0;i<m.indices.length;i+=3)if(kind.includes(m.vertices[m.indices[i]*STRIDE+6]))n++
    return n
  }
  const far=chunk(10,pack),reserve=chunk(11,pack),fallback=chunk(11,null)
  assert.equal(counts(far,[50]),0,'mesh upgrade is local, not a compulsory atlas task')
  assert.equal(counts(fallback,[50]),0)
  assert.ok(counts(fallback,[5,13])>7400,'offline forest still carries its plants')
  assert.ok(counts(reserve,[5,13])<counts(fallback,[5,13])*.77)
  // Kind 51 is also used by the new original procedural rachises.
  // Count the increment above the fallback, keeping the same mesh budget.
  const native=counts(reserve,[50,51])-counts(fallback,[51])
  assert.ok(native>9900&&native<17600,native)
})
