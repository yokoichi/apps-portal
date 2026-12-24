import test from 'node:test'
import assert from 'node:assert/strict'
import {dryPebbleWeight,pebbleColour,weatheredPebbleGLSL} from '../yakushima-walk/weathered-pebbles.js'
import {fragment} from '../yakushima-walk/shaders.js'
test('dry small-stone finish excludes entrance, main ford, shelter and summit',()=>{
 for(const z of [10,36,72,132,146,264,272,280,284,323,420,540,552])assert.equal(dryPebbleWeight(z,2),0,z)
 for(const z of [177,240,295,368]){assert.equal(dryPebbleWeight(z,2),1);assert.equal(dryPebbleWeight(z,25),0)}
 assert(fragment.includes(weatheredPebbleGLSL))
 assert.match(fragment,/float bed=kind==20\?1\.:groundSkirt\(p,offset\)/)
 assert.match(fragment,/if\(\(kind==20\|\|kind==1\|\|kind==8\)&&dist<25\.\)/)
})
test('patina is stronger on buried facets and mineral variation is seeded per continuous stone',()=>{
 let tone=[],salt=[]
 for(let s=0;s<8;s+=.02){
   const toe=pebbleColour(s,-.2,.68),peak=pebbleColour(s,.92,.68)
   assert.equal(toe.tone,peak.tone);assert.equal(toe.salt,peak.salt)
   assert(toe.patina>peak.patina+.30)
   tone.push(toe.tone);salt.push(toe.salt)
 }
 assert(Math.max(...tone)-Math.min(...tone)>.98)
 assert(salt.filter(v=>v>.5).length>40&&salt.filter(v=>v>.5).length<180)
})
