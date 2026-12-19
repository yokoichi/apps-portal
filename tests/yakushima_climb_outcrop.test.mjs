import {test} from 'node:test'
import assert from 'node:assert/strict'
import {groundY,Mesh,STRIDE,chunk} from '../yakushima-walk/world.js'
import {path,limit} from '../yakushima-walk/trail.js'
import {climbOutcropShape,clearOfClimbTrunks} from '../yakushima-walk/climb-outcrop.js'
const env={groundY,path,limit}

test('the new bank outcrops bury a full perimeter in the actual trail terrain',()=>{
 let sites=0
 for(const z of [433.3,447.1,459.8,467.6,481.3,493.9,506.3,521.4,531.1])
 for(const offset of [-8.3,-4.2,-2.8,2.65,4.6,8.5]){
  const {rows}=climbOutcropShape(path(z)+offset,z,.91,1.03,1.14,z*.093,.33,env)
  assert.ok(rows.length>=5&&rows.length<=8)
  assert.ok(rows[0].length>=8&&rows[0].length<=12)
  for(const [x,y,L] of rows[0]){
   assert.ok(y<groundY(x,L)-.31,[x,y,L])
  }
  for(let j=0;j<rows[0].length;j++){
   const a=rows[0][j],b=rows[0][(j+1)%rows[0].length],c=rows[1][j]
   for(const [u,v] of [[.15,.15],[.46,.16],[.16,.44]]){
    const [x,y,L]=a.map((x,i)=>x*(1-u-v)+b[i]*u+c[i]*v)
    assert.ok(y<groundY(x,L)-.019,[offset,z,x,y,L])
   }
  }
  assert.ok(rows.flat().every(([x,y,L])=>Number.isFinite(x+y+L)&&Math.abs(x-path(L))>limit(L)+.61))
  assert.ok(rows.at(-1).every(([x,y,L])=>y>groundY(x,L)+.56))
  sites++
 }
 assert.equal(sites,54)
})

test('reshaped bank rocks spend the legacy random sequence, without changing neighbour placement',()=>{
 for(const d of [2.7,5.8,8.2])for(const detail of [5,8,11]){
   const a=new Mesh(833846),b=new Mesh(833846),z=481.3,x=path(z)+d
   a.rock([x,groundY(x,z),z],1.05,1.03,.98,1,.79,detail,0,'rockbank')
   b.rock([x,groundY(x,z),z],1.05,1.03,.98,1,.79,detail,0,'climb-outcrop')
   assert.equal(a.R(),b.R())
   const {vertices,indices}=b.pack()
   for(let i=0;i<vertices.length;i+=STRIDE)assert.ok(Math.abs(Math.hypot(...vertices.subarray(i+3,i+6))-1)<1e-4)
   assert.ok(indices.length/3<161)
 }
})

test('the actual generated ascent rocks have planted skirts and do not enter the walking area',()=>{
 const old=Mesh.prototype.rock
 let sites=0,samples=0,maxVertices=0,protectedTrunks=0
 Mesh.prototype.rock=function(position,rx,ry,rz,kind,shade,detail,rim,seat){
   const start=this.n
   const height=old.apply(this,arguments)
   const [x,_,z]=position
   if(!clearOfClimbTrunks(x,z)){
     assert.equal(seat,'rockbank')
     protectedTrunks++
   }
   if(seat!=='climb-outcrop')return height
   const d=Math.abs(x-path(z))
   const n=d<6.25?(rx>1.08?11:10):8,first=start*STRIDE,fresh=this.v
   maxVertices=Math.max(maxVertices,this.n-start)
   const at=i=>fresh.subarray(first+i*STRIDE,first+i*STRIDE+3)
   for(let j=0;j<n;j++){
     const a=at(j),b=at((j+1)%n),c=at(n+j)
     assert.ok(a[1]<groundY(a[0],a[2])-.16)
     for(const [u,v] of [[.30,.13],[.53,.19],[.13,.48]]){
       const X=a[0]*(1-u-v)+b[0]*u+c[0]*v,Z=a[2]*(1-u-v)+b[2]*u+c[2]*v
       const Y=a[1]*(1-u-v)+b[1]*u+c[1]*v
       assert.ok(Y<groundY(X,Z)-.014,JSON.stringify({x,z,X,Y,Z,slack:groundY(X,Z)-Y}))
       samples++
     }
   }
   for(let i=start;i<start+(d<6.25?7:5)*n;i++){
     const [X,Y,Z]=fresh.subarray(i*STRIDE,i*STRIDE+3)
     assert.ok(Number.isFinite(X+Y+Z)&&Z>=425&&Z<=535&&Math.abs(X-path(Z))>limit(Z)+.59)
   }
   sites++
   return height
 }
 try{for(let i=17;i<=22;i++)chunk(i)}
 finally{Mesh.prototype.rock=old}
 assert.ok(sites>130&&sites<290,{sites,samples})
 assert.equal(protectedTrunks,9)
 assert.ok(samples>3500&&maxVertices<200)
})
