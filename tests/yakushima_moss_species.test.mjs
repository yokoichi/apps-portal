import test from 'node:test'
import assert from 'node:assert/strict'
import {mossSpeciesTint} from '../yakushima-walk/moss-fiber-light.js'
test('moss colony pigment varies between wet deep shade and sun-exposed olive tips',()=>{
 const damp=mossSpeciesTint(.31,.34,.9,.32),sun=mossSpeciesTint(.83,.78,.1,.89)
 assert(damp[2]>sun[2]&&sun[0]>damp[0])
 assert(sun[1]>.96&&damp[1]>.96)
 assert([...damp,...sun].every(x=>x>.70&&x<1.22))
})
