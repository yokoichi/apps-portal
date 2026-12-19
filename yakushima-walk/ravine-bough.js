// A local, removable original object; no startup or route data dependency.
import {path,smooth} from './trail.js?v=7'
export const ravineBoughSites=Object.freeze([Object.freeze({z:83.97,d:-6.57,a:-.20,s:1.14})])
export const ravineBoughNear=z=>z>59&&z<99
const STRIDE=10
const kinds=new Set([40,42,43])

export function decodeRavineBough(buffer){
 const v=new DataView(buffer)
 if(v.byteLength<30||v.byteLength>243000||v.getUint32(0)!==0x59524231)throw Error('Ravine bough header')
 const n=v.getUint32(4,true),m=v.getUint32(8,true)
 if(n<1400||n>9300||m<3800||m>34890||m%3||12+18*n+2*m!==v.byteLength)throw Error('Ravine bough counts')
 const vertices=new Float32Array(n*STRIDE),indices=new Uint32Array(m)
 for(let i=0;i<n;i++){
  const at=12+18*i,x=v.getInt16(at,true),y=v.getInt16(at+2,true),z=v.getInt16(at+4,true)
  const u=v.getInt16(at+6,true),w=v.getInt16(at+8,true),p=v.getInt16(at+10,true),len=Math.hypot(u,w,p),kind=v.getUint8(at+12)
  if(Math.abs(x)>3250||Math.abs(z)>3250||y< -1170||y>7000||len<22000||!kinds.has(kind))
   throw Error('Ravine bough vertex')
  vertices.set([.001*x,.001*y,.001*z,u/len,w/len,p/len,kind,
   v.getUint8(at+13)/255,v.getUint16(at+14,true)/65535,v.getUint16(at+16,true)/65535],i*STRIDE)
 }
 for(let i=0;i<m;i++){
  const q=v.getUint16(12+18*n+2*i,true)
  if(q>=n)throw Error('Ravine bough index')
  indices[i]=q
 }
 return {vertices,indices}
}

export function placeRavineBough({vertices,indices},site,ground){
 const {z,d,a,s}=site,c=Math.cos(a),q=Math.sin(a)
 const X=path(z)+d,y0=ground(X,z)-.14,out=new Float32Array(vertices)
 for(let i=0;i<vertices.length;i+=STRIDE){
  const [u,y,v,nx,ny,nz]=vertices.subarray(i,i+6)
  const Z=z+(q*u+c*v)*s,x=X+(c*u-q*v)*s
  // Only the root tips follow the ground between the foot and the
  // existing granite. The hooked trunk and all leaves remain undeformed.
  const adjust=(1-smooth(.008,.67,y))*(ground(x,Z)-y0-.14)
  out.set([x,y0+y*s+adjust,Z,nx*c-nz*q,ny,nx*q+nz*c],i)
 }
 return {vertices:out,indices}
}

export async function loadRavineBough(){
 try{
  const r=await fetch(new URL('./flora/ravine-bough.ykd?v=20261219.3',import.meta.url))
  return r.ok?decodeRavineBough(await r.arrayBuffer()):null
 }catch{return null}
}
