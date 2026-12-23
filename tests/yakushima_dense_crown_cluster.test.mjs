import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {denseCrownSite,clusterUV,clusterAtlasUV} from '../yakushima-walk/dense-crown-cluster.js'
import {alphaMipmaps} from '../yakushima-walk/leaf-alpha.js'
import {path,floor} from '../yakushima-walk/trail.js'
test('the optional full crown stamp flags only dry, visible upper ravine foliage',()=>{
 const z=48,p=[path(z)+7,floor(z)+5,z]
 assert(denseCrownSite(p,2.4,.83,path,floor))
 assert(!denseCrownSite([p[0],floor(z)+.3,z],2.4,.83,path,floor))
 assert(!denseCrownSite([p[0],p[1],300],2.4,.83,path,floor))
 const raw=clusterUV(.48,true)
 assert.equal(clusterAtlasUV(raw,.43,false)[0],.48)
 const a=clusterAtlasUV(raw,.43,true),b=clusterAtlasUV(.48,.43,true)
 assert(a[0]>.5&&a[1]<.5&&b[0]<.5&&b[1]<.5)
})
test('mipmapped atlas retains the existing crown mask per tile and optional volume asset stays compact',()=>{
 const size=16,old=new Uint8Array(size*size*4)
 for(let i=0;i<old.length;i+=4){old[i]=old[i+1]=old[i+2]=255;old[i+3]=(i/4)%3===0?255:0}
 const atlas=new Uint8Array(size*2*size*2*4)
 for(let y=0;y<size;y++)atlas.set(old.subarray(y*size*4,(y+1)*size*4),y*size*2*4)
 const a=alphaMipmaps(old,size,1,true),b=alphaMipmaps(atlas,size*2,2,true)
 for(let j=0;j<a.length-1;j++)for(let y=0;y<a[j].size;y++)
  assert.deepEqual(a[j].data.subarray(y*a[j].size*4,(y+1)*a[j].size*4),b[j].data.subarray(y*b[j].size*4,y*b[j].size*4+a[j].size*4))
 const asset=fs.readFileSync(new URL('../yakushima-walk/flora/ravine-crown-cluster.webp',import.meta.url))
 assert(asset.length<45000)
 assert.equal(asset.toString('ascii',8,12),'WEBP')
})
test('the dense cedar needle profile is independently authored and the old needle material can serve as fallback',()=>{
 const b=fs.readFileSync(new URL('../yakushima-walk/flora/ravine-needle-cluster.webp',import.meta.url))
 assert(b.length<45000)
 assert.equal(b.toString('ascii',8,12),'WEBP')
 const s=fs.readFileSync(new URL('../yakushima-walk/shaders.js',import.meta.url),'utf8')
 assert.match(s,/denseNeedle=\(k==25\|\|k==6\)&&uv.x>1.125/)
 assert.match(s,/denseNeedle\?uv.x-1.25/)
 assert.match(s,/denseNeedle&&textureSize\(crownAlpha,0\).x==512/)
})
