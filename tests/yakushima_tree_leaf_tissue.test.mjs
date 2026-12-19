import test from 'node:test'
import assert from 'node:assert/strict'
import {fragment} from '../yakushima-walk/shaders.js'
test('surface tissue differentiates young tips from old leaves, and underside is always matte',async()=>{
 const mod=await import('../yakushima-walk/tree-leaf-tissue.js').catch(()=>({}))
 assert.equal(typeof mod.treeLeafTissue,'function')
 assert(fragment.includes(mod.treeLeafTissueGLSL))
 const [u,old,mid]=[0.11,.62,.51]
 const mature=mod.treeLeafTissue(u,old,mid,false),flush=mod.treeLeafTissue(.91,old,mid,false)
 const below=mod.treeLeafTissue(.91,old,mid,true)
 assert(flush.veil>mature.veil&&below.gloss<flush.gloss&&below.roughness>flush.roughness)
 for(let u=0;u<=1;u+=.11)for(let age=0;age<=1;age+=.11){
  const t=mod.treeLeafTissue(u,age,.5,u>.5)
  assert(t.roughness>=.33&&t.roughness<=.83&&t.veil>=0&&t.veil<=1&&t.gloss>0&&t.gloss<=.24)
 }
})
