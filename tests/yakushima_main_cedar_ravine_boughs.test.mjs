import assert from 'node:assert/strict'
import test from 'node:test'
import {mainCedarRavineBoughs,mainCedarSite} from '../yakushima-walk/ravine-crown-skirts.js'
import {Mesh,groundY,random,STRIDE} from '../yakushima-walk/world.js'
import {path,limit,floor} from '../yakushima-walk/trail.js'
test('selected existing ravine cedar trunks gain physically attached branches with a fixed per tree budget',()=>{
 const z=72,d=11.7,x=path(z)+d,y=groundY(x,z),p=[x,y,z]
 const site={p,axis:[[x,y-1,z],[x,y+.4,z],[x+.15,y+1.5,z],[x+.29,y+4.9,z+.22],[x+.65,y+9.5,z+.43]],r:.44,h:14.8,light:.91}
 assert.ok(mainCedarSite(z,d,.44));assert.ok(!mainCedarSite(140,d,.44));assert.ok(!mainCedarSite(z,3,.44))
 const env={path,limit,floor,groundY,random,Mesh},a=mainCedarRavineBoughs(site,env)
 assert.deepEqual(a,mainCedarRavineBoughs(site,env))
 assert.ok(a.indices.length/3>30&&a.indices.length/3<500)
 let wood=0,foliage=0
 for(let i=0;i<a.vertices.length;i+=STRIDE){
  const [x,y,z,,,,k]=a.vertices.subarray(i,i+7)
  assert.ok(Math.abs(x-path(z))>limit(z)+.85||y>floor(z)+2.85)
  assert.ok(y>groundY(x,z)+.21)
  if(k===14)wood++;if(k===25||k===40)foliage++
 }
 assert(wood>0&&foliage>wood*.12)
})
