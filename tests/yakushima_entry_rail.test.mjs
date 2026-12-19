import test from 'node:test'
import assert from 'node:assert/strict'
import {entryRailEnd,entryRailCap,entryBeamRing,packEntryBeam,packEntryPost} from '../yakushima-walk/entry-rail.js'
import {Mesh,groundY,chunk,SPAN,STRIDE} from '../yakushima-walk/world.js'
import {path,floor,limit} from '../yakushima-walk/trail.js'

test('plain trailhead rail ends cut off only where a grounded post carries them',()=>{
  for(const direction of [-1,1])for(const station of [-5,17]){
    const height=2.4,grade=(x,z)=>2.36+direction*.045*x+.032*z
    const end=entryRailEnd(station,direction,{path:z=>.04*z,floor:()=>height,groundY:grade})
    assert.equal(end.postTop[2],station)
    assert.ok(direction*(end.postTop[0]-.04*station)>.85)
    assert.ok(end.postFoot[1]<grade(end.postFoot[0],station)-.12)
    for(let i=0;i<3;i++){
      const c=end.beamCenters[i]
      assert.equal(c[2],station)
      assert.ok(c[1]>end.postFoot[1]&&c[1]<end.postTop[1])
    }
    assert.equal(end.outersign,Math.sign(station))
  }
})

test('rail ends have finite woodgrain UVs and outward normals on an unchanged rail radius',()=>{
  for(const k of [-1,1]){
    const pts=[],faces=[],m={point(...p){pts.push(p);return pts.length-1},tri(...f){faces.push(f)}}
    entryRailCap(m,[.8,.9,4],[0,0,k],.074,7,.9)
    assert.equal(faces.length,7)
    assert.equal(pts.length,8)
    for(const [p,n,kind,_l,u,v] of pts){
      assert.ok(p.concat(n).every(Number.isFinite))
      assert.equal(kind,80)
      assert.equal(n[2],k)
      assert.ok(Math.hypot(p[0]-.8,p[1]-.9)<.076)
      assert.ok(u>=0&&u<=1&&v>=0&&v<=1)
    }
  }
})

test('curved entrance rails share identical end rings across stations',()=>{
 for(const side of [-1,1])for(const h of [1,.49,-.11]){
  for(let z=-5;z<17;z++){
   const terrain={path,floor},m=new Mesh(883),r=9
   packEntryBeam(m,z,h,side,terrain)
   const previous=[...m.pack().vertices]
   const next=new Mesh(883)
   packEntryBeam(next,z+1,h,side,terrain)
   assert.deepEqual(previous.slice(-((r+1)*10)),Array.from(next.pack().vertices.subarray(0,(r+1)*10)))
   for(let i=0;i<=r;i++){
    const [p,n]=entryBeamRing(z,h,side,i,r,terrain)
    assert(p.concat(n).every(Number.isFinite))
    assert(Math.abs(p[0]-path(p[2]))>limit(p[2])+.16)
   }
  }
 }
})
test('entrance post cap uses the exact upper ring, with a seated foot',()=>{
 for(const side of [-1,1]){
  const z=4,x=path(z)+side*.86,y=floor(z),m=new Mesh(4)
  packEntryPost(m,[x,y,z],groundY,.786)
  const v=m.pack().vertices,roots=[],wood=[],cap=[]
  for(let i=0;i<v.length;i+=10){
   if(v[i+6]===14){
    if(v[i+1]<y-.1)roots.push(Array.from(v.subarray(i,i+3)))
    if(Math.abs(v[i+1]-(y+1.07))<1e-5)wood.push(Array.from(v.subarray(i,i+3)))
   }
   if(v[i+6]===80)cap.push(Array.from(v.subarray(i,i+3)))
  }
  assert(roots.every(([X,Y,Z])=>Y<groundY(X,Z)-.09))
  assert.equal(cap.length,11)
  assert(cap.slice(1).every(p=>wood.some(q=>p.every((a,i)=>a===q[i]))))
 }
})

test('the jointless rail sections remain separate from rendered creek triangles',()=>{
 const wet=new Set([4,24,27,75]),box=(v,a,b,c)=>
  Array.from({length:3},(_,i)=>[Math.min(v[a+i],v[b+i],v[c+i]),Math.max(v[a+i],v[b+i],v[c+i])])
 const intersects=(a,b)=>[0,1,2].every(i=>a[i][0]<=b[i][1]&&b[i][0]<=a[i][1])
 for(const tile of [-1,0]){
  const {vertices:v,indices:f}=chunk(tile),bounds=[]
  for(let i=0;i<f.length;i+=3){
   const a=f[i]*STRIDE,b=f[i+1]*STRIDE,c=f[i+2]*STRIDE
   if(wet.has(v[a+6]))bounds.push(box(v,a,b,c))
  }
  for(const z of Array.from({length:22},(_,j)=>j-5).filter(z=>Math.floor(z/SPAN)===tile)){
   const m=new Mesh(26)
   for(const side of [-1,1]){
    for(const h of [1,.49,-.11])packEntryBeam(m,z,h,side,{path,floor})
    if(z%2===0)packEntryPost(m,[path(z)+side*.86,floor(z),z],groundY,.30)
   }
   const {vertices:v,indices:f}=m.pack()
   for(let j=0;j<f.length;j+=3){
    const frame=box(v,f[j]*STRIDE,f[j+1]*STRIDE,f[j+2]*STRIDE)
    assert(!bounds.some(water=>intersects(frame,water)))
   }
  }
 }
})
