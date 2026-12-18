import test from 'node:test'
import assert from 'node:assert/strict'
import {entranceDeckFilm,entryDeckRainGLSL} from '../yakushima-walk/entry-deck-rain.js'

test('reflection film is confined to the upper face of the entrance deck',()=>{
 for(const z of [-4.8,0,8,16.75])assert(entranceDeckFilm(z,.98))
 for(const z of [-6,16.98,19,57,72,90,162,552])assert(!entranceDeckFilm(z,.99))
 for(const up of [-.9,-.1,0,.4,.68])assert(!entranceDeckFilm(7,up))
 assert(!entryDeckRainGLSL.includes('uniform sampler'))
})
