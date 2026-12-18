import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {path,limit} from '../yakushima-walk/trail.js'
import {groundY,wetBank} from '../yakushima-walk/world.js'
import {rockSites,rockNear,decodeSculptedRocks,placeSculptedRock} from '../yakushima-walk/sculpted-rock.js'
test('foreground stone scans add relief only to dry, grounded banks outside the playable strip',async()=>{
  const file=await readFile(new URL('../yakushima-walk/flora/grounded-rocks.ykr',import.meta.url))
  assert.ok(!rockNear(0)&&!rockNear(552)&&file.byteLength<295000)
  const mesh=decodeSculptedRocks(Uint8Array.from(file).buffer)
  assert.equal(mesh.length,3)
  assert.ok(rockSites.length>=10)
  for(const site of rockSites){
   const {vertices,indices}=placeSculptedRock(mesh,site,groundY)
   assert.ok(rockNear(site.z))
   assert.ok(indices.length/3>900&&indices.length/3<5200)
   let contacts=0,top=0,green=0
   for(let i=0;i<vertices.length;i+=10){
     const [x,y,z,,,,kind]=vertices.subarray(i,i+7)
     assert.ok(Math.abs(x-path(z))>limit(z)+.26,JSON.stringify({site,x,z}))
     assert.ok(!wetBank(x-path(z),z,.12))
     const offset=y-groundY(x,z)
     if(offset<-.08)contacts++
     if(offset>.18)top++
     if(kind===43)green++
   }
   assert.ok(contacts>100&&top>250&&green>200)
  }
})
