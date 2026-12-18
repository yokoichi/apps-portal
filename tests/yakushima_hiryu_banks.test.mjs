import assert from 'node:assert/strict'
import test from 'node:test'
import {hiryuBanks} from '../yakushima-walk/hiryu-banks.js'
import {path,limit} from '../yakushima-walk/trail.js'
import {groundY,wetBank} from '../yakushima-walk/world.js'
test('Hiryu Otoshi shelves join the real slope and do not cross the trail or the channel',()=>{
  const bank=hiryuBanks()
  assert.deepEqual(bank,hiryuBanks())
  assert.ok(bank.indices.length/3>1000&&bank.indices.length/3<8400)
  let hidden=0,exposed=0
  for(let i=0;i<bank.vertices.length;i+=10){
    const [x,y,z,,,,kind]=bank.vertices.subarray(i,i+7)
    const d=x-path(z),r=y-groundY(x,z)
    assert.ok(d<-limit(z)-2.5&&!wetBank(d,z,.46),JSON.stringify({x,z,d}))
    assert.ok(kind===36||kind===43||kind===28)
    assert.ok(z>24&&z<50)
    if(r<-.13)hidden++
    if(r>.08)exposed++
  }
  assert.ok(hidden>=120&&exposed>500,JSON.stringify({hidden,exposed}))
  for(let i=0;i<bank.indices.length;i+=3){
    const [a,b,c]=bank.indices.subarray(i,i+3)
    const type=k=>bank.vertices[k*10+6]
    assert.equal(type(a),type(b))
    assert.equal(type(a),type(c))
  }
})
