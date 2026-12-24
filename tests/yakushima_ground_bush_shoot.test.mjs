import test from 'node:test';import assert from 'node:assert/strict'
import {packGroundBush} from '../yakushima-walk/ground-bush-shoot.js'
import {Mesh} from '../yakushima-walk/world.js'
test('The existing ground shoot becomes a bounded group of individual curved leaves and attached petioles',()=>{
 const m=new Mesh(311),env={path:()=>0,limit:()=>.95,floor:()=>0,groundY:()=>0}
 const base=[2.03,.012,303],count=packGroundBush(m,base,.7,.72,.58,.23,.92,.11,env)
 assert(count>=12&&count<=20,count)
 const {vertices:v,indices:f}=m.pack()
 assert(f.length/3<950)
 const stem=[],leaf=[]
 for(let i=0;i<v.length;i+=10){
  const [x,y,z,nx,ny,nz,k]=v.subarray(i,i+7)
  assert(y>=-.022);assert(Math.abs(x)>.95)
  assert(Math.abs(Math.hypot(nx,ny,nz)-1)<.0002)
  if(k===51)stem.push([x,y,z]);else if(k===54||k===90)leaf.push([x,y,z])
 }
 assert(leaf.length>150)
 assert(stem.some(p=>Math.hypot(p[0]-base[0],p[1]-base[1],p[2]-base[2])<.025))
 // Each actual curved lamina has a nearby petiole, not detached cards.
 assert(leaf.some(p=>stem.some(q=>Math.hypot(...p.map((x,i)=>x-q[i]))<.011)))
})

test('The ranked actual native walk meshes replace the visible low bushes without forcing the unusable uphill card',async()=>{
 // Instrument the exact module instance used by the shipping route worker.
 // A prior cache query creates a second Mesh prototype after release stamps.
 const {readFileSync:readSource}=await import('node:fs')
 const routeURL=new URL('../yakushima-walk/route-mesh.js',import.meta.url)
 const source=readSource(routeURL,'utf8')
 const spec=source.match(/from ['"](\.\/world\.js[^'"]*)['"]/)
 assert(spec,'route mesh imports world')
 const {Mesh:RouteMesh,groundY,closeDetail}=await import(new URL(spec[1],routeURL))
 const {buildRouteTile}=await import('../yakushima-walk/route-mesh.js')
 const {groundBushCandidate}=await import('../yakushima-walk/ground-bush-shoot.js')
 const {path,limit,floor}=await import('../yakushima-walk/trail.js')
 const {readFileSync}=await import('node:fs'),read=s=>{const b=readFileSync(new URL('../yakushima-walk/'+s,import.meta.url));return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)}
 const {decodeFlora}=await import('../yakushima-walk/flora-fit.js'),flora=decodeFlora(read('flora/understory.ylf'))
 const {unpackYakusugi}=await import('../yakushima-walk/yakusugi-history.js'),historical=await unpackYakusugi(read('flora/yakusugi-history.ykz'))
 const {unpackNamedTrees}=await import('../yakushima-walk/named-trees.js'),named=await unpackNamedTrees(read('flora/named-yakusugi.ykz'))
 const original=RouteMesh.prototype.spray
 let found=0,replaced=0
 RouteMesh.prototype.spray=function(p,a,L,W,r,kind,shade,bend){
  const before=this.groundBushCount||0,start=this.n,prev=this.m
  const out=original.call(this,p,a,L,W,r,kind,shade,bend)
  if(groundBushCandidate(p,a,L,W,kind,path,floor)){
   found++
   if((this.groundBushCount||0)>before){
    replaced++;assert((this.m-prev)/3<=950)
    for(let i=start*10;i<this.n*10;i+=10)if(this.v[i+6]===54){
      const [x,y,z,nx,ny,nz]=this.v.subarray(i,i+6)
      assert(y>=groundY(x,z)-.025);assert(Math.abs(x-path(z))>limit(z)+.137||y<=floor(z)+.123)
      assert(Math.abs(Math.hypot(nx,ny,nz)-1)<.0007)
    }
   }
  }
  return out
 }
 try{
  for(let i=0;i<=23;i++)buildRouteTile(i,flora,historical,named)
  for(let i=0;i<56;i++)closeDetail(i,false,flora)
 }finally{RouteMesh.prototype.spray=original}
 assert.equal(found,34);assert.equal(replaced,33)
})
