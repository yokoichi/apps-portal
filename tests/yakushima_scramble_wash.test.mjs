import test from 'node:test'
import assert from 'node:assert/strict'
import {scrambleWash, scrambleWashGLSL} from '../yakushima-walk/scramble-wash.js'
import {fragment} from '../yakushima-walk/shaders.js'
test('runoff follows interrupted longitudinal swales and disappears outside the climb',()=>{
  assert.equal(scrambleWash(.39,410),0)
  assert.equal(scrambleWash(.39,552),0)
  for(let z=458;z<=535;z+=.31){
    assert.equal(scrambleWash(-3.6,z),0)
    assert.equal(scrambleWash(3.6,z),0)
    for(let d=-1;d<=1;d+=.18){
      const x=scrambleWash(d,z)
      assert(x>=0&&x<=1)
      assert(Math.abs(scrambleWash(d,z+.001)-x)<.02)
    }
  }
  let pockets=0,breaks=0
  for(let z=459;z<537;z+=.33){
    const damp=Math.max(...Array.from({length:41},(_,i)=>scrambleWash((i-20)*.034,z)))
    if(damp>.62)pockets++
    if(damp<.10)breaks++
  }
  assert(pockets>32)
  assert(breaks>12)
})
test('shared runoff code is restricted to existing soil and nearby ascent rock materials',()=>{
  assert(fragment.includes(scrambleWashGLSL))
  assert.match(fragment,/if\(dist<34\.&&p\.z>449\.&&p\.z<540\.\)/)
  assert.match(fragment,/washGroove\(uv\.x,p\.z\)/)
})
