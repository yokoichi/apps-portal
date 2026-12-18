import assert from 'node:assert/strict'
import test from 'node:test'
import {path,floor,limit} from '../yakushima-walk/trail.js'
import {Mesh,STRIDE,groundY} from '../yakushima-walk/world.js'
import {hutGeometry} from '../yakushima-walk/shiratani-hut.js'
test('white hut is outside the route and actually touches its footings, with glazed recesses',()=>{
 const m=new Mesh(42)
 hutGeometry(m,{path,floor,groundY})
 let buried=0,glass=0,paint=0,metal=0,roof=0
 const {vertices:v}=m.pack()
 for(let i=0;i<v.length;i+=STRIDE){
    const [x,y,z,nx,ny,nz,kind]=v.subarray(i,i+7)
    assert.ok(Math.abs(x-path(z))>limit(z)+.64&&z>218&&z<228)
    assert.ok(Math.abs(Math.hypot(nx,ny,nz)-1)<.0003)
    if(kind===60&&y<groundY(x,z)-.11)buried++
    if(kind===62)glass++
    if(kind===61)paint++
    if(kind===22)metal++
    if(kind===11&&ny>.85)roof++
 }
 assert.ok(v.length>7400&&buried>20&&glass>=48&&paint>=120&&metal>110&&roof>=8,{buried,glass,paint,metal,roof})
})

test('porous entry screen has real openings, and both eaves carry separate soffit normals',()=>{
 const m=new Mesh(31)
 hutGeometry(m,{path,floor,groundY})
 const {vertices,indices}=m.pack()
 const sz=222.75,sx=path(sz)+6.2,base=floor(sz)-.055
 const local=i=>{
   const [x,y,z,nx,ny,nz,k]=vertices.subarray(i*STRIDE,i*STRIDE+7)
   return [.5224*(x-sx)-.8527*(z-sz),y-base,.8527*(x-sx)+.5224*(z-sz),k,ny]
 }
 let lowerEaves=0
 for(let i=0;i<vertices.length/STRIDE;i++){
   const v=local(i);if(v[3]===78){lowerEaves++;assert(v[4]<-.993)}
 }
 assert.equal(lowerEaves,8)
 const hit=(h,v)=>{
   for(let k=0;k<indices.length;k+=3){
     const [a,b,c]=[indices[k],indices[k+1],indices[k+2]].map(local)
     if(a[3]!==61||![a,b,c].every(q=>q[0]< -2.56&&q[0]> -2.82))continue
     const dy=b[1]-a[1],dz=b[2]-a[2],ey=c[1]-a[1],ez=c[2]-a[2]
     const area=dy*ez-dz*ey
     if(Math.abs(area)<1e-8)continue
     const dh=h-a[1],dv=v-a[2],r=(dh*ez-dv*ey)/area,s=(dy*dv-dz*dh)/area
     if(r>=0&&s>=0&&r+s<=1.)return true
   }
   return false
 }
 assert.ok(hit(.608,-2.772),'solid crossmember is present')
 assert.ok(!hit(.697,-2.772),'light travels through the adjacent opening')
})
