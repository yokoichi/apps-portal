import test from 'node:test'
import assert from 'node:assert/strict'
import {Mesh,STRIDE} from '../yakushima-walk/world.js'
import {floor,path,limit} from '../yakushima-walk/trail.js'
test('near-tree shoots anchor to their branch, stay above the player, and add a bounded number of folded leaves',async()=>{
 const model=await import('../yakushima-walk/branch-tips.js').catch(()=>({}))
 assert.equal(typeof model.packBranchTips,'function')
 const z=286,from=[path(z)+.90,floor(z)+4.8,z],m=new Mesh(1234)
 assert(model.packBranchTips(m,from,2.6,1.32,.19,.78,708,{path,floor,limit})>0)
 const {vertices:v,indices}=m.pack()
 let leaves=0,attachment=Infinity
 const shades=new Set(),normals=new Set()
 for(let i=0;i<v.length;i+=STRIDE){
  const [x,y,q,nx,ny,nz,kind,l]=v.subarray(i,i+STRIDE)
  assert(Math.abs(Math.hypot(nx,ny,nz)-1)<.001)
  if(kind===54){leaves++;shades.add(Math.round(l*128));normals.add((nx*17).toFixed(0)+':'+(ny*17).toFixed(0))}
  else attachment=Math.min(attachment,Math.hypot(x-from[0],y-from[1],q-from[2]))
  if(Math.abs(x-path(q))<limit(q)+.18)assert(y>floor(q)+2.47)
 }
 assert(leaves>=56&&leaves<=265&&normals.size>=18&&shades.size>=8)
 assert(attachment<.02)
 assert(indices.length/3<240)
 const n=new Mesh(1234)
 assert.equal(model.packBranchTips(n,[from[0],floor(z)+.88,z],2.6,1.32,.19,.78,708,{path,floor,limit}),0)
 assert.equal(n.pack().vertices.length,0)
})
