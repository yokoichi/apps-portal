import assert from 'node:assert/strict'
import test from 'node:test'
import {alphaMipmaps} from '../yakushima-walk/leaf-alpha.js'
import {fragment,depthFragment} from '../yakushima-walk/shaders.js'
test('stem and leaf-edge transmission survives minification without affecting alpha',()=>{
 const size=16,a=new Uint8Array(size*size*4)
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){
  const k=4*(j*size+i),v=(i>=8&&j>=8)?(i<12?74:224):255
  a.set([255,255,v,(i+j)%3===0?0:255],k)
 }
 const current=alphaMipmaps(a,size,2,true),legacy=alphaMipmaps(a,size,2)
 for(let l=0;l<legacy.length;l++){
  const cells=current[l].data,original=legacy[l].data
  for(let j=3;j<cells.length;j+=4)assert.equal(cells[j],original[j])
 }
 for(let l=1;l<=2;l++){
  const {size:n,data}=current[l]
  assert.equal(data[4*(n*(n/2)+n/2)+2],74)
  assert.equal(data[4*(n*(n/2)+n-1)+2],224)
  assert.equal(data[4*(n/2-1)+2],255)
 }
 assert.match(fragment,/leafSurface\(uv,kind\)/)
 assert.match(fragment,/crownOptics/)
 assert.match(depthFragment,/leafMask\(uv,kind\)<.53/)
})
