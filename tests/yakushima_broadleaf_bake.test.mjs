import test from 'node:test'
import assert from 'node:assert/strict'
import {decodeSugiStamp} from '../yakushima-walk/sugi-baked-stamp.js'
import {BROAD_SIZE,BROAD_RLE} from '../yakushima-walk/broadleaf-baked-atlas.js'
import {readFileSync} from 'node:fs'
test('authored three-dimensional broadleaf spray has organic gaps and a nonuniform optical tissue map',()=>{
 const data=decodeSugiStamp(BROAD_RLE,BROAD_SIZE),inks=new Set()
 let covered=0
 for(let i=0;i<data.length;i+=4)if(data[i+3]>=96){covered++;inks.add(data[i+2])}
 const f=covered/(BROAD_SIZE*BROAD_SIZE)
 assert(f>.20&&f<.38,{f,inks:inks.size})
 assert(inks.size>=6)
 assert(BROAD_RLE.length<95000)
 const renderer=readFileSync(new URL('../yakushima-walk/renderer.js',import.meta.url),'utf8')
 assert.match(renderer,/paintBakedBroadleaf\(ctx\)/)
})
