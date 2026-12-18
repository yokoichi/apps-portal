import test from 'node:test'
import assert from 'node:assert/strict'
import {alphaMipmaps} from '../yakushima-walk/leaf-alpha.js'
test('thin canopies retain coverage when reduced without leaking into the neighboring atlas tile',()=>{
 const width=32,src=new Uint8Array(width*width*4)
 for(let y=0;y<width;y++)for(let x=0;x<width;x++){
   src[(y*width+x)*4+3]=(x<16&&y<16&&x%4===1)?255:0
 }
 const l=alphaMipmaps(src,width,2)
 assert.equal(l.length,6)
 assert.equal(l[0].data,src)
 const second=l[2]
 let surviving=0
 for(let y=0;y<second.size;y++)for(let x=0;x<second.size;x++){
   const v=second.data[(y*second.size+x)*4+3]
   if(x>=4||y>=4)assert.equal(v,0)
   if(v>=96)surviving++
 }
 assert.ok(surviving>0&&surviving<=16)
})
