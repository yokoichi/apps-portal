import test from 'node:test'
import assert from 'node:assert/strict'
import {glassStems,reflectedTree,glassInterior} from '../yakushima-walk/hut-glass.js'
import {fragment} from '../yakushima-walk/shaders.js'
test('nearby trunks form broad reflection shapes, not copies of the original photo',()=>{
 const q=[10.44,17.46,221.96],s=glassStems[0],d=[s[0]-q[0],.06,s[1]-q[2]],m=Math.hypot(...d)
 const a=d.map(x=>x/m)
 assert(reflectedTree(q,a,s)>.80)
 assert(reflectedTree(q,a.map(x=>-x),s)===0)
 assert(reflectedTree(q,[a[2],a[1],-a[0]],s)===0)
 assert(fragment.includes(glassInterior))
})
