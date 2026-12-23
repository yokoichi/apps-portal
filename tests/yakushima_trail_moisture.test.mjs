import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {inflateSync} from 'node:zlib'
test('terrain-derived damp soil stays within the original trail and alpha-255 is a dry fallback',()=>{
 const asset=readFileSync(new URL('../yakushima-walk/materials/forest-ground-contact.ygc',import.meta.url))
 const w=asset.readUInt16BE(4),h=asset.readUInt16BE(6),field=inflateSync(asset.subarray(12))
 assert.equal(w,64);assert.equal(h,1309)
 let wet=0,strong=0
 for(let j=0;j<h;j++)for(let k=0;k<w;k++){
   const moisture=255-field[(j*w+k)*4+3]
   const z=j<396?12+j*.5:j<916?210+(j-396)*.25:340+(j-916)*.5
   const d=(k-31.5)*.2
   if(moisture){
     wet++;if(moisture>110)strong++
     assert.ok(Math.abs(d)<1.4)
     assert.ok((z>146&&z<211)||(z>236&&z<335)||(z>342&&z<410))
   }
 }
 assert.ok(wet>3000&&wet<6500);assert.ok(strong>40&&strong<300)
 const s=readFileSync(new URL('../yakushima-walk/ground-contact.js',import.meta.url),'utf8')
 assert.match(s,/1\.-texture\(skyAccess,uv\)\.a/)
 assert.match(s,/w<\.003/)
})
