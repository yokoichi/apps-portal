import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const code=readFileSync(new URL('../yakushima-walk/renderer.js',import.meta.url),'utf8')
test('tree cards carry asymmetric connected woody forks and bounded silhouettes',async()=>{
 const mod=await import('../yakushima-walk/tree-silhouettes.js').catch(()=>({}))
 assert.equal(typeof mod.treeSpray,'function','new tree atlas must have explicit twig structure')
 assert.match(code,/paintTreeSpray\(ctx/)
 const r=mod.treeSpray(48317)
 assert.deepEqual(r,mod.treeSpray(48317))
 assert.notDeepEqual(r,mod.treeSpray(48318))
 assert(r.length>=20 && r.length<=70)
 let narrow=0,wide=0,amount=0
 for(const branch of r){
  for(const [x,y] of [branch.a,branch.k,branch.b])assert(x>=.015&&x<=.985&&y>=.01&&y<=.99)
  for(const blade of branch.blades){
   const [x,y]=blade.a,[z,w]=blade.b,length=Math.hypot(z-x,w-y)
   assert(x>=.015&&x<=.985&&y>=.01&&y<=.99&&z>=.015&&z<=.985&&w>=.01&&w<=.99)
   if(blade.width<.19)narrow++
   if(blade.width>.28)wide++
   amount+=length**2*blade.width
  }
 }
 assert(narrow>=40&&wide>=20)
 assert(amount>.06&&amount<.68,amount)
})
