// Blender-authored fallen cedar / backed by the actual bank triangles.
import {path} from './trail.js?v=7'
export const creekWoodSites=Object.freeze([Object.freeze({z:10.67,d:2.83,a:.096,s:1.17})])
export const creekWoodNear=z=>z>3.3&&z<37
const STRIDE=10
const clamp=x=>Math.min(1,Math.max(0,x))
const kinds=new Set([42,43,53,54])
export function decodeCreekWood(buffer){
  const v=new DataView(buffer)
  if(v.byteLength<32||v.byteLength>190000||v.getUint32(0)!==0x594b5731)
    throw Error('Creek wood header')
  const n=v.getUint32(4,true),m=v.getUint32(8,true)
  if(n<900||n>7500||m<2400||m>35000||m%3||12+18*n+2*m!==v.byteLength)
    throw Error('Creek wood geometry')
  const vertices=new Float32Array(n*STRIDE),indices=new Uint32Array(m)
  let at=12
  for(let i=0;i<n;i++,at+=18){
    const x=v.getInt16(at,true),y=v.getInt16(at+2,true),z=v.getInt16(at+4,true)
    const nx=v.getInt16(at+6,true),ny=v.getInt16(at+8,true),nz=v.getInt16(at+10,true),s=Math.hypot(nx,ny,nz)
    const type=v.getUint8(at+12)
    if(Math.abs(x)>2000||y< -950||y>1950||Math.abs(z)>3950||s<21000||!kinds.has(type))
      throw Error('Creek wood vertex')
    vertices.set([x*.001,y*.001,z*.001,nx/s,ny/s,nz/s,type,v.getUint8(at+13)/255,
      v.getUint16(at+14,true)/65535,v.getUint16(at+16,true)/65535],i*STRIDE)
  }
  for(let i=0;i<m;i++,at+=2){
    const j=v.getUint16(at,true)
    if(j>=n)throw Error('Creek wood index')
    indices[i]=j
  }
  return {vertices,indices}
}
export function placeCreekWood({vertices,indices},site,ground){
  const {z,d,a,s}=site,c=Math.cos(a),sn=Math.sin(a)
  const out=new Float32Array(vertices)
  const at=(x,w)=>{
    const Z=z+(sn*x+c*w)*s
    return [path(Z)+d+(c*x-sn*w)*s,Z]
  }
  for(let i=0;i<vertices.length;i+=STRIDE){
    const [x,y,w,nx,ny,nz]=vertices.subarray(i,i+6)
    const [X,Z]=at(x,w)
    const [A,B]=at(0,w)
    const bed=ground(X,Z),spine=ground(A,B)
    // Bark and ferns fold along the axis as a whole; the small root feet
    // inherit the bank at their actual x/z instead of skating above it.
    const e=Math.max(0,Math.min(1,(y+.095)*2.6))
    const y0=bed+(spine-bed)*e*.78
    const fore=clamp(-w/1.22)
    const top=y0+y*s-.169-.132*fore*fore
    out.set([X,top,Z,nx*c-nz*sn,ny,nx*sn+nz*c],i)
  }
  return {vertices:out,indices}
}
export async function loadCreekWood(){
  try{
    const r=await fetch(new URL('./flora/creek-wood.ykd?v=20261219.1',import.meta.url))
    return r.ok?decodeCreekWood(await r.arrayBuffer()):null
  }catch{return null}
}
