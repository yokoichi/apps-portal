import {test} from 'node:test'
import assert from 'node:assert/strict'
import {dressFordBank} from '../yakushima-walk/ford-bedrock.js'
import {Mesh,SPAN,STRIDE,groundY,random,wetBank} from '../yakushima-walk/world.js'
import {path} from '../yakushima-walk/trail.js'

test('ford granite shelves have in-ground lower rings and stay off both the trail and stream',()=>{
  const m=new Mesh(98)
  dressFordBank(m,5*SPAN,SPAN,{path,groundY,random,wetBank})
  const packed=m.pack(),v=packed.vertices
  let detailed=0,buried=0,lo=Infinity,hi=-Infinity
  for(let i=0;i<v.length;i+=STRIDE){
    const [x,y,z,,,,kind]=v.subarray(i,i+7)
    if(kind!==76)continue
    const d=x-path(z),h=y-groundY(x,z)
    assert(Math.abs(d)>3.81)
    assert(!wetBank(d,z,.53))
    lo=Math.min(lo,d);hi=Math.max(hi,d)
    detailed++
    if(h<-.145)buried++
  }
  assert(packed.indices.length/3>2250&&packed.indices.length/3<9500, String(packed.indices.length/3))
  assert(detailed>1500)
  assert(buried>detailed*.17)
  assert(lo<-10&&hi>9)
  const gutter=new Mesh(98)
  dressFordBank(gutter,2*SPAN,SPAN,{path,groundY,random,wetBank})
  assert.equal(gutter.m,0)
})

test('inclined dry ford rocks have close-set crowns, not disconnected downslope undersides',()=>{
   for(const [d,z] of [[4.26,128.41],[5.12,127.96],[6.63,126.9],[-9.8,136.02]]){
     const x=path(z)+d,g=groundY(x,z),m=new Mesh(32)
     const ry=.71
     m.rock([x,g-.19,z],.82,ry,.63,1,.9,8,0,'ford-face')
     const {vertices}=m.pack()
     for(let i=0;i<vertices.length;i+=STRIDE){
       const [x,y,z]=vertices.subarray(i,i+3)
       assert(y-groundY(x,z)<.53)
       if(i<8*STRIDE)assert(y<groundY(x,z)-.12)
     }
   }
})
