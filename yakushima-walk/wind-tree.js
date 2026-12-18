// A single Blender-sculpted foreground cedar, seated in the slope just
// before the clearing. The summit remains open in front of the player.
import {path,smooth} from './trail.js?v=7'

export const windTreeSites=Object.freeze([Object.freeze({z:524.08,d:2.45,scale:.87,yaw:.13})])
export const windTreeNear=z=>z>496&&z<549
const kinds=new Set([31,32,37,38,49,51])
const stride=10
export function decodeWindTree(buffer){
 const d=new DataView(buffer)
 if(d.byteLength<64||d.byteLength>244000||d.getUint32(0)!==0x594b5432||d.getUint16(4,true)!==1||d.getUint16(6,true)!==18)
   throw Error('Ridge tree header')
 const n=d.getUint32(8,true),faces=d.getUint32(12,true)
 if(n<20||n>12500||faces<3||faces>31500||faces%3||16+n*18+faces*2!==d.byteLength)
   throw Error('Ridge tree counts')
 const vertices=new Float32Array(n*stride),indices=new Uint32Array(faces)
 let p=16
 for(let a=0;a<vertices.length;a+=stride,p+=18){
   const x=d.getInt16(p,true)/2048,y=d.getInt16(p+2,true)/2048,z=d.getInt16(p+4,true)/2048
   const A=d.getInt16(p+6,true),B=d.getInt16(p+8,true),C=d.getInt16(p+10,true),n=Math.hypot(A,B,C)
   const k=d.getUint8(p+12)
   if(Math.abs(x)>4.5||Math.abs(z)>3.5||y<-.92||y>8.1||n<10000||!kinds.has(k))
     throw Error('Ridge tree vertex')
   vertices.set([x,y,z,A/n,B/n,C/n,k,d.getUint8(p+13)/255,d.getUint16(p+14,true)/65535,d.getUint16(p+16,true)/65535],a)
 }
 for(let i=0;i<faces;i++,p+=2){
   const index=d.getUint16(p,true)
   if(index>=n)throw Error('Ridge tree index')
   indices[i]=index
 }
 return {vertices,indices}
}
export function placeWindTree({vertices:src,indices},site,groundY){
 const vertices=new Float32Array(src),origin=path(site.z)+site.d
 const level=groundY(origin,site.z),s=Math.sin(site.yaw),c=Math.cos(site.yaw)
 for(let a=0;a<src.length;a+=stride){
   const x=origin+site.scale*(c*src[a]-s*src[a+2])
   const z=site.z+site.scale*(s*src[a]+c*src[a+2]),y=src[a+1]
   const bedding=1-smooth(.17,1.14,y)
   // Fade the ground deformation out in the bark; the thin branches
   // and airy silhouette are not pulled out of shape by a sloping soil.
   const settle=groundY(x,z)-level
   vertices.set([x,level+settle*bedding+y*site.scale-.052,z,
      c*src[a+3]-s*src[a+5],src[a+4],s*src[a+3]+c*src[a+5]],a)
 }
 return {vertices,indices}
}
export async function loadWindTree(){
 try{
   const r=await fetch(new URL('./flora/wind-tree.ykd?v=20261219.2',import.meta.url))
   return r.ok?decodeWindTree(await r.arrayBuffer()):null
 }catch{return null}
}
