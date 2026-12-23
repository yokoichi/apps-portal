import test from 'node:test'
import assert from 'node:assert/strict'
import {decodeSugiStamp} from '../yakushima-walk/sugi-baked-stamp.js'
import {SUGI_SIZE,SUGI_RLE} from '../yakushima-walk/sugi-baked-atlas.js'

test('authored 3D cedar projection keeps needle gaps and optical differences, within startup byte budget',()=>{
 const p=decodeSugiStamp(SUGI_RLE,SUGI_SIZE),colors=new Set()
 assert.equal(p.length,SUGI_SIZE*SUGI_SIZE*4)
 let covered=0,air=0,thin=0
 for(let i=0;i<p.length;i+=4){
   const a=p[i+3]
   if(a>=96){covered++;colors.add(p[i+2])}
   else if(a===0)air++
   else thin++
 }
 const fraction=covered/(SUGI_SIZE*SUGI_SIZE)
 assert(fraction>.21&&fraction<.46,JSON.stringify({fraction,air,thin,encoded:SUGI_RLE.length,colors:colors.size}))
 assert(colors.size>=5&&air>30000&&thin>1000)
 assert(SUGI_RLE.length<145000,SUGI_RLE.length)
})
test('invalid or truncated RLE is rejected',()=>{
 assert.throws(()=>decodeSugiStamp('AQ8=',4))
 assert.throws(()=>decodeSugiStamp('AAAA',4))
})
