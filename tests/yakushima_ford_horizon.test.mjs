import test from 'node:test'
import assert from 'node:assert/strict'
test('outer ford silhouette lowers its procedural knife-edge without altering river or near bank',async()=>{
 const {roundFordHorizon}=await import('../yakushima-walk/ford-horizon.js')
 for(let z=112;z<=151;z+=.25){
   for(let d=-32;d<=45;d+=.5)assert.equal(roundFordHorizon(18,d,z,6),18)
   if(z<=121||z>=145)assert.equal(roundFordHorizon(18,-45,z,6),18)
 }
 const ridge=roundFordHorizon(19.85,-45,130.67,6)
 assert(ridge<16.0&&ridge>11.5,ridge)
 assert(roundFordHorizon(11.5,-45,130.67,6)<=11.5,'never fills a lower natural opening')
})
