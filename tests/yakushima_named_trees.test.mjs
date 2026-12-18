import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {unpackNamedTrees,placeNamedTree,namedTreeSites,namedTreesNear} from '../yakushima-walk/named-trees.js'
import {chunk,SPAN,STRIDE,groundY} from '../yakushima-walk/world.js'
import {floor,path,limit} from '../yakushima-walk/trail.js'
const b=fs.readFileSync(new URL('../yakushima-walk/flora/named-yakusugi.ykz',import.meta.url))
const raw=b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)
test('moss, pale cedar and a deep hollow are distinct original meshes with rooted feet',async()=>{
 const pack=await unpackNamedTrees(raw)
 assert.equal(pack.length,3)
 assert.ok(b.length<710000)
 assert.ok(!namedTreesNear(0)&&namedTreesNear(355)&&!namedTreesNear(552))
 for(let i=0;i<3;i++){
   const {vertices:v}=placeNamedTree(pack,i,groundY)
   let count=0,soil=0
   for(let k=0;k<v.length;k+=STRIDE){
     const [x,y,z,,,,kind]=v.subarray(k,k+7),d=Math.abs(x-path(z)),height=y-floor(z)
     if(kind===[69,37,55][i])count++
     if(y<groundY(x,z)-.16)soil++
     if(height>.20&&height<2.20)assert.ok(d>limit(z)+.115,JSON.stringify({i,k,x,y,z,d,height}))
   }
   assert.ok(count>=870&&soil>180,JSON.stringify({i,count,soil}))
 }
 const kinds=[0,0]
 for(const z of [356,390]){
   const m=chunk(Math.floor(z/SPAN),null,null,pack)
   for(let k=0;k<m.vertices.length;k+=STRIDE){
     if(m.vertices[k+6]===67)kinds[0]++
     if(m.vertices[k+6]===68)kinds[1]++
   }
 }
 assert.deepEqual(kinds,[4,4])
})
