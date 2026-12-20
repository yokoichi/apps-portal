import test from 'node:test'
import assert from 'node:assert/strict'
import {contactPatina,pebbleContactGLSL} from '../yakushima-walk/pebble-contact.js'
import {fragment} from '../yakushima-walk/shaders.js'
test('only dry grove pebbles get an irregular darker contact stain',()=>{
 assert.equal(contactPatina(132,1,0,.7),0)
 assert.equal(contactPatina(412,1,0,.7),0)
 assert.equal(contactPatina(298,27,0,.7),0)
 assert.ok(contactPatina(298,1,.02,.68)>contactPatina(298,1,.90,.68)+.24)
 assert.ok(contactPatina(298,1,.2,.76)>contactPatina(298,1,.2,.34))
 assert.ok(contactPatina(298,1,.97,.73)>.12)
 assert.ok(fragment.includes(pebbleContactGLSL))
 assert.match(fragment,/kind==20\?grovePebblePatina\(p\.z,dist,uv\.y,/)
})
