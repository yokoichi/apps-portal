import test from 'node:test'
import assert from 'node:assert/strict'
import {Mesh,STRIDE,groundY} from '../yakushima-walk/world.js'
import {path,floor,limit} from '../yakushima-walk/trail.js'
import {bridgeStation,approachRail} from '../yakushima-walk/bridge-rig.js'
test('both threaded suspension towers have round steel posts rising from concrete bedded anchors',()=>{
 for(const z of [57,87]){
  const m=new Mesh(441),level=floor(z)
  bridgeStation(m,z,{path,floor,groundY})
  const {vertices:v}=m.pack()
  let steel=0,bottoms=0,cables=0,sections=[new Set(),new Set()]
  for(let i=0;i<v.length;i+=STRIDE){
    const [x,y,Z,nx,ny,nz,mat]=v.subarray(i,i+7)
    assert.ok(Number.isFinite(x+y+Z+nx+ny+nz))
    if(mat===59){
       steel++
       if(Math.abs(Z-z)<.28&&y>level+2&&y<level+3)sections[x>path(z)?1:0].add(Math.round(nx*100))
    }
    if(mat===60&&y<groundY(x,Z)-.1)bottoms++
    if(mat===7)cables++
  }
  assert.ok(steel>155&&bottoms>=24&&sections.every(k=>k.size>=7)&&cables>100,{steel,bottoms,sections,cables})
 }
})
test('dry approach handrails stay outside the playable strip and sink their footings',()=>{
 const m=new Mesh(1982)
 for(const z of [51,52,53,54,90,91,92])
   approachRail(m,z,{path,floor,groundY})
 const {vertices:v}=m.pack()
 let below=0
 for(let i=0;i<v.length;i+=STRIDE){
   const [x,y,z]=v.subarray(i,i+3)
   assert.ok(Math.abs(x-path(z))>limit(z)+.13)
   if(y<groundY(x,z)-.07)below++
 }
 assert.ok(v.length>3000&&below>=20)
})

test('new ravine faces are draped below the cables without stepping into the channel',async()=>{
 const {satsukiBanks}=await import('../yakushima-walk/hiryu-banks.js')
 const {wetBank,SPAN}=await import('../yakushima-walk/world.js')
 assert.equal(satsukiBanks(4,SPAN),null)
 let count=0,buried=0,shown=0
 for(const i of [2,3]){
  const m=satsukiBanks(i,SPAN)
  for(let k=0;k<m.vertices.length;k+=STRIDE){
   const [x,y,z]=m.vertices.subarray(k,k+3),d=x-path(z)
   const h=y-groundY(x,z)
   assert.ok(Math.abs(d)>5.3&&!wetBank(d,z,.55))
   count++
   if(h<-.14)buried++
   if(h>.12)shown++
  }
 }
 assert.ok(count>1100&&buried>110&&shown>550,{count,buried,shown})
})
