import assert from 'node:assert/strict'
import test from 'node:test'
import {Mesh,STRIDE} from '../yakushima-walk/world.js'
import {floor,path,limit} from '../yakushima-walk/trail.js'
import {addCedarShoot} from '../yakushima-walk/cedar-shoot-mesh.js'

test('modeled cedar needles spiral around woody stems, remain above the walk, and are cheap',()=>{
 const z=286,root=[path(z)+.7,floor(z)+3.55,z],m=new Mesh(42)
 const before=+m.n
 assert.ok(addCedarShoot(m,root,1.91,1.07,.72,391,{path,floor,limit})>=37)
 const {vertices:v,indices}=m.pack()
 let offset=Infinity,needles=0
 for(let j=before*STRIDE;j<v.length;j+=STRIDE){
  const [x,y,z,nx,ny,nz,k]=v.subarray(j,j+STRIDE)
  assert.ok(Math.abs(Math.hypot(nx,ny,nz)-1)<.002)
  if(Math.abs(x-path(z))<limit(z)+.21)assert.ok(y>floor(z)+2.60)
  if(k===86)needles++
  else offset=Math.min(offset,Math.hypot(x-root[0],y-root[1],z-root[2]))
 }
 assert.ok(needles>=170&&needles<=350)
 assert.ok(offset<.019)
 assert.ok(indices.length/3<270)
 const low=new Mesh(42)
 assert.equal(addCedarShoot(low,[root[0],floor(z)+1.68,z],1.91,1.07,.72,391,{path,floor,limit}),0)
 assert.equal(low.n,0)
})
