import {microShelfData} from './micro-shelf-data.js?v=20261224.1'
import {path,limit} from './trail.js?v=7'
// Actual triangle indices in the original Blender nurse log. Chosen
// offline by tracing from both the real walking eye and each exposed
// bark face; the mouth and old foliage are left untouched.
export const microShelfSites=Object.freeze([
 Object.freeze([299.20,8025,.105,0,.92]),Object.freeze([299.20,9177,.074,1,.88]),
 Object.freeze([311.35,8019,.097,1,.91]),Object.freeze([311.35,9159,.071,0,.85]),
 Object.freeze([353.10,705,.089,0,.92]),Object.freeze([353.10,1113,.070,1,.88])
])
const {hypot,abs,max}=Math
const unit=a=>{const n=hypot(...a)||1;return a.map(x=>x/n)}
let packs=null
export function decodeMicroShelves(){
 if(packs)return packs
 packs=microShelfData.map(text=>{
  const bytes=Uint8Array.from(atob(text),c=>c.charCodeAt(0)),d=new DataView(bytes.buffer)
  const n=d.getUint16(0,true),count=d.getUint16(2,true)
  if(n<90||n>400||count%3||4+11*n+2*count!==bytes.length)throw Error('micro shelf mesh')
  const v=[],f=[];let at=4
  for(let i=0;i<n;i++,at+=11){
   const p=[0,2,4].map(k=>d.getInt16(at+k,true)/8192),normal=unit([6,7,8].map(k=>d.getInt8(at+k)))
   if(hypot(...normal)<.95)throw Error('micro shelf normal')
   v.push({p,n:normal,u:d.getUint8(at+9)/255,t:d.getUint8(at+10)/255})
  }
  for(let i=0;i<count;i++,at+=2){const q=d.getUint16(at,true);if(q>=n)throw Error('micro shelf index');f.push(q)}
  return {v,f}
 })
 return packs
}
export function microShelfAnchor(mesh, face){
 const v=mesh.vertices,f=mesh.indices
 if(face<0||face%3||face+2>=f.length)return null
 const ids=Array.from(f.subarray(face,face+3),j=>j*10)
 if(!ids.every(i=>[42,53].includes(v[i+6])))return null
 const p=[0,1,2].map(k=>ids.reduce((s,i)=>s+v[i+k]/3,0)),N=unit([3,4,5].map(k=>ids.reduce((s,i)=>s+v[i+k]/3,0)))
 return {p,N}
}
export function appendMicroShelves(mesh,site,groundY){
 if(site.kind!==1)return mesh
 const selected=microShelfSites.filter(row=>abs(row[0]-site.z)<.001)
 if(!selected.length)return mesh
 const out=[],tri=[]
 for(const [,face,size,variant,tone] of selected){
  const anchor=microShelfAnchor(mesh,face)
  if(!anchor)continue
  const {p,N}=anchor,E=unit([N[0],0,N[2]]),H=[E[2],0,-E[0]]
  if(abs(N[1])>.57)continue
  const start=p.map((v,i)=>v-N[i]*.019),shape=decodeMicroShelves()[variant]
  const positions=shape.v.map(q=>[start[0]+(H[0]*q.p[0]*.87+E[0]*q.p[2])*size,
    start[1]+q.p[1]*size,start[2]+(H[2]*q.p[0]*.87+E[2]*q.p[2])*size])
  if(positions.some(([x,y,z])=>abs(x-path(z))<limit(z)+.24||y<groundY(x,z)+.095))continue
  const base=mesh.vertices.length/10+out.length/10
  for(let j=0;j<positions.length;j++){
    const q=shape.v[j],n=unit([H[0]*q.n[0]/.87+E[0]*q.n[2],q.n[1],H[2]*q.n[0]/.87+E[2]*q.n[2]])
    out.push(...positions[j],...n,84,tone*(.81+.13*q.t),q.u,q.t)
  }
  for(const j of shape.f)tri.push(base+j)
 }
 if(!tri.length)return mesh
 const v=new Float32Array(mesh.vertices.length+out.length),f=new Uint32Array(mesh.indices.length+tri.length)
 v.set(mesh.vertices);v.set(out,mesh.vertices.length);f.set(mesh.indices);f.set(tri,mesh.indices.length)
 return {vertices:v,indices:f}
}
