import assert from 'node:assert/strict'
import {test} from 'node:test'
import {path,floor} from '../yakushima-walk/trail.js'
import {entryWetShore} from '../yakushima-walk/entry-wet-rock.js'
test('capillary darkening follows the actual early creek height and fades beyond its banks',()=>{
 for(const z of [.5,6.41,12.27,20.38,34.71,39.68]){
  const bank=path(z)-4.75+.75*Math.sin(z*.17-1)
  const y=floor(z)-1.08-.23*Math.sin(z*.36)+.07*Math.sin(z*1.6)
  assert(Math.abs(entryWetShore(bank,y,z).free)<1e-10)
  assert(entryWetShore(bank,y,z).lower>.9)
  assert(entryWetShore(bank,y+.51,z).lower<.7)
  assert.equal(entryWetShore(bank,y+1.24,z).lower,0)
  assert.equal(entryWetShore(path(z),y,z).lower,0)
  assert.equal(entryWetShore(bank-7,y,z).lower,0)
 }
 assert.equal(entryWetShore(-5,-1,69).lower,0)
})
