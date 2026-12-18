import {test} from 'node:test'
import assert from 'node:assert/strict'
import {airRoomAt,packAir} from '../yakushima-walk/forest-air.js'
import {groundY,random} from '../yakushima-walk/world.js'
test('motion in the rays is sparse and world-anchored, absent at startup and from the summit',()=>{
 assert.equal(airRoomAt(0).length,0);assert.equal(airRoomAt(552).length,0)
 const rooms=airRoomAt(281)
 assert(rooms.length>=2)
 const high=packAir(rooms,groundY,random,true),low=packAir(rooms,groundY,random,false)
 assert(low.indices.length<high.indices.length)
 assert(high.indices.length<800)
 assert.deepEqual(high,packAir(rooms,groundY,random,true))
 for(let k=0;k<high.vertices.length;k+=40){
  const [x,y,z,,size,style]=high.vertices.slice(k,k+6)
  assert(y>groundY(x,z)+.80)
  if(style)assert(size<.104)
  else assert(size<.015)
 }
})
