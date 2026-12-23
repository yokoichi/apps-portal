import test from 'node:test'
import assert from 'node:assert/strict'
import {leafFlex} from '../yakushima-walk/leaf-motion.js'
import {needleFlex,NEEDLE_KIND} from '../yakushima-walk/cedar-needle-material.js'
import {Mesh} from '../yakushima-walk/world.js'
import {path,floor,limit} from '../yakushima-walk/trail.js'
import {addCedarShoot} from '../yakushima-walk/cedar-shoot-mesh.js'
test('individual sugi needles have a separate material and a lower anchored flex than broad leaves',()=>{
 const z=302,root=[path(z)+3.3,floor(z)+3.0,z],a=new Mesh(12),b=new Mesh(12)
 const count=addCedarShoot(a,root,1.91,1.07,.72,391,{path,floor,limit})
 const old=addCedarShoot(b,root,1.91,1.07,.72,391,{path,floor,limit},54)
 assert.equal(count,old);assert(count>37)
 let n=0
 for(let i=0;i<a.n*10;i+=10){
  const p=a.v.subarray(i,i+10),q=b.v.subarray(i,i+10)
  for(let j=0;j<10;j++)if(j!==6)assert.equal(p[j],q[j])
  if(p[6]===NEEDLE_KIND){n++;assert.equal(q[6],54)}
 }
 assert(n>=count*5)
 for(let t=0;t<20;t++){
  assert.deepEqual(needleFlex(...root,0,t),[0,0,0])
  const L=leafFlex(...root,1,t),S=needleFlex(...root,1,t)
  assert(Math.hypot(...S)<=.50*Math.hypot(...L)+1e-12)
 }
})
