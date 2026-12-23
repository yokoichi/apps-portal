import test from 'node:test'
import assert from 'node:assert/strict'
import {fernFrondProfile} from '../yakushima-walk/fern-spray.js'
test('fern card has rooted, asymmetric tapering curved pinnae, all within the allocated atlas quadrant',()=>{
 const f=fernFrondProfile(),g=fernFrondProfile()
 assert.deepEqual(f,g)
 assert.equal(f.blades.length,37)
 assert.ok(f.stem[0][1]<10&&f.stem.at(-1)[1]>498)
 const lengths=f.blades.slice(0,-1).map(p=>p.length)
 assert.ok(Math.max(...lengths)-Math.min(...lengths)>70)
 for(const b of f.blades){
  for(const [x,y] of b.outline)assert.ok(x>=4&&x<=508&&y>=4&&y<=509)
  assert.ok(b.outline.some(([x,y])=>Math.hypot(x-b.base[0],y-b.base[1])<1))
 }
 assert.ok(Math.abs(f.blades[4].length-f.blades[5].length)>2)
})
test('the real browser foliage atlas uses the pinned fern frond artist pass',async()=>{
 const {readFile}=await import('node:fs/promises')
 const renderer=await readFile(new URL('../yakushima-walk/renderer.js',import.meta.url),'utf8')
 assert.ok(renderer.includes('paintFernFrond(ctx,304)'))
})
