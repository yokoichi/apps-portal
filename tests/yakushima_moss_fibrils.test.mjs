import test from 'node:test'
import assert from 'node:assert/strict'
import {Mesh,random,STRIDE} from '../yakushima-walk/world.js'
import {mossFibrils} from '../yakushima-walk/moss-fibrils.js'

test('small moss leaves are attached with coherent outward-facing light normals',()=>{
  const m=new Mesh(799),p=[11,3,4],n=[-.6,.8,0]
  for(let i=0;i<20;i++)mossFibrils(m,p,n,.15,1.,random(516+i))
  const {vertices,indices}=m.pack()
  let atSurface=0,high=0
  for(let i=0;i<vertices.length;i+=STRIDE){
    const [x,y,z,nx,ny,nz,kind]=vertices.subarray(i,i+7)
    assert.equal(kind,28)
    const h=(x-p[0])*n[0]+(y-p[1])*n[1]+(z-p[2])*n[2]
    if(h<0)atSurface++
    if(h>.026)high++
    assert.ok(nx*n[0]+ny*n[1]+nz*n[2]>.80)
  }
  assert.equal(atSurface,7*20)
  assert.ok(high>18)
  assert.ok(indices.length/3<=14*20)
})

test('rock-surface fibres are short and do not cover wet faces with solid cards',()=>{
 const p=[11,3,4],n=[-.6,.8,0],m=new Mesh(19)
 mossFibrils(m,p,n,.138,1,random(534),true)
 const {vertices,indices}=m.pack()
 assert.equal(indices.length/3,6)
 for(let j=0;j<vertices.length;j+=3*STRIDE){
   const y=[0,1,2].map(i=>j+i*STRIDE)
     .map(i=>(vertices[i]-p[0])*n[0]+(vertices[i+1]-p[1])*n[1])
   assert.ok(y[0]<0&&y[1]<0&&y[2]>0)
 }
})
