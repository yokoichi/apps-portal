import test from 'node:test'
import assert from 'node:assert/strict'
import {forestShadowToe} from '../yakushima-walk/shadow-toe.js'
import {readFileSync} from 'node:fs'
test('shadow toe preserves pure black and the old bright/open-sky curve while recovering dark forest detail',()=>{
 const old=v=>Math.max(0,(v-.224)*(1.081+.033*.9)+.224)
 assert.deepEqual(forestShadowToe([0,0,0],.9,0),[0,0,0])
 const low=forestShadowToe([.04,.04,.04],.9,0)[0]
 assert.ok(low>old(.04)+.013&&low<.04)
 assert.equal(forestShadowToe([.30,.30,.30],.9,0)[0],old(.30))
 assert.equal(forestShadowToe([.04,.04,.04],.9,1)[0],old(.04))
 let prev=0
 for(let i=0;i<=1000;i++){const y=i/1000,v=forestShadowToe([y,y,y],.9,0)[0];assert.ok(v>=prev);prev=v}
})
test('the real post process uses the new toe before the existing gentle photographic grade',()=>{
 const s=readFileSync(new URL('../yakushima-walk/shaders.js',import.meta.url),'utf8')
 assert.ok(s.includes('c=forestShadowToe(c,forestMood,openness)'))
 assert.ok(s.indexOf('c=forestShadowToe(c,forestMood,openness)')<s.indexOf('c=fieldGrade(c,photographic)'))
})
