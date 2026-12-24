import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,statSync} from 'node:fs'
const source=n=>readFileSync(new URL('../yakushima-walk/'+n,import.meta.url),'utf8')
test('original coarse granite is a lazy optional mineral slice, not a new scene/terrain or startup asset',()=>{
  const mat=source('materials.js'),renderer=source('renderer.js'),shader=source('shaders.js')
  assert.match(mat,/reserve\(tile,LAYERS\+3\)/)
  assert.match(mat,/reserve\(tile,LAYERS\+2\);withGranite=false/)
  assert.match(mat,/reserve\(tile,LAYERS\+1\);withBark=false/)
  assert.match(mat,/!graniteSlot/)
  assert.match(renderer,/if\(localGraniteNear\(z\)\)graniteReady\(\)/)
  assert.match(renderer,/if\(localGraniteNear\(z\)\)tasks.push\(graniteReady\(\)\)/)
  assert.match(shader,/graniteMix>\.002&&\(kind==10\|\|kind==23\|\|kind==66\)&&p.z>544.&&dist<19./)
  assert.match(shader,/sampledSurface\(p\*1\.333\+drift,mw,dpdx\*1\.333,dpdy\*1\.333,8.,dir,\.006\)/)
  assert.ok(statSync(new URL('../yakushima-walk/materials/yakushima-granite-original.webp',import.meta.url)).size<225000)
})
