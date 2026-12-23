import test from 'node:test'
import assert from 'node:assert/strict'
import {summitSkyWindow} from '../yakushima-walk/summit-sky-color.js'
test('the summit sky deepens only above the horizon and toward open air, never changing shaded forest skies',()=>{
 assert.equal(summitSkyWindow(.25,0),0);assert.equal(summitSkyWindow(-.02,1),0)
 assert(summitSkyWindow(.20,1)>.58);assert(summitSkyWindow(.35,1)>.95)
})
