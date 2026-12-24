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

test('silver glazing rebates and two dark panes fit the existing exterior opening',()=>{
 const m=new Mesh(43);hutGeometry(m,{path,floor,groundY})
 const {vertices:v}=m.pack()
 const z0=222.75,x0=path(z0)+6.20,h0=floor(z0)-.055
 const panels=new Set()
 let seen=0
 for(let i=0;i<v.length;i+=STRIDE){
   const [x,y,z,nx,ny,nz,kind,grade]=v.subarray(i,i+STRIDE)
   const u=.5224*(x-x0)-.8527*(z-z0),along=.8527*(x-x0)+.5224*(z-z0)
   if(kind===62&&nx*.8527+nz*.5224<-.99&&u>-.15&&y>h0+.94&&y<h0+2.04)panels.add(Math.round(100*grade))
   if(kind!==81)continue
   assert.ok(u>-.158&&u<2.30&&along< -2.204&&along> -2.267)
   assert.ok(y>h0+.927&&y<h0+2.066)
   seen++
 }
 assert.deepEqual([...panels].sort(),[55,62])
 assert.ok(seen>=120)
})

test('a weathered concrete apron connects the doorway and shelf and stops before the trail',()=>{
 const m=new Mesh(47);hutGeometry(m,{path,floor,groundY})
 const {vertices:v}=m.pack()
 const z0=222.75,x0=path(z0)+6.20,h0=floor(z0)-.055
 let surface=0,buried=0
 const edges=[]
 for(let i=0;i<v.length;i+=STRIDE){
   const [x,y,z,,ny,,kind]=v.subarray(i,i+STRIDE)
   if(kind!==60)continue
   const rho=.8527*(x-x0)+.5224*(z-z0)
   if(rho<-2.45&&y>h0+.045&&y<h0+.098&&ny>.985){
     surface++;edges.push(rho)
     assert.ok(Math.abs(x-path(z))>limit(z)+.64)
   }
   if(rho<-2.45&&y<groundY(x,z)-.14)buried++
 }
 assert.equal(surface,6)
 assert(buried>=12&&new Set(edges.map(n=>n.toFixed(2))).size===3,JSON.stringify({edges,buried}))
})

test('Official hut reference: dark recessed door transom and attached faded vertical labels are present',()=>{
 const m=new Mesh(42);hutGeometry(m,{path,floor,groundY})
 const {vertices:v,indices:f}=m.pack(),z0=222.75,x0=path(z0)+6.20,y0=floor(z0)-.055
 const local=i=>{const [x,y,z]=v.subarray(i*10,i*10+3);return [.5224*(x-x0)-.8527*(z-z0),y-y0,.8527*(x-x0)+.5224*(z-z0),v[i*10+6]]}
 let glass=0,paper=0
 for(let i=0;i<v.length/10;i++){
  const a=local(i)
  if(a[3]===62&&a[0]>-2.06&&a[0]<-1.06&&a[1]>2.12&&a[1]<2.53)glass++
  if(a[3]===91)paper++
 }
 assert(glass>=12&&paper>=16)
 function ray(u,h){
  let hit=null,best=999
  for(let j=0;j<f.length;j+=3){
   const [a,b,c]=[f[j],f[j+1],f[j+2]].map(local)
   const [ax,ay,az,k]=a,ux=b[0]-ax,uy=b[1]-ay,vx=c[0]-ax,vy=c[1]-ay,det=ux*vy-uy*vx
   if(Math.abs(det)<1e-8)continue
   const s=((u-ax)*vy-(h-ay)*vx)/det,t=(ux*(h-ay)-uy*(u-ax))/det
   if(s<0||t<0||s+t>1)continue
   const d=az+s*(b[2]-az)+t*(c[2]-az)
   if(d<best){best=d;hit=k}
  }
  return hit
 }
 assert.equal(ray(-1.57,2.31),62,'transom opening is real glass, not plaster')
})
