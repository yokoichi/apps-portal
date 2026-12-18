// The low, broad arrival landmark is out on the dry streambank; no
// footprint, path or waterfall timing depends on this optional asset.
import {path} from './trail.js?v=7'
const STRIDE=10
export const ikoiwaSites=Object.freeze([Object.freeze({z:20.78,d:-10.03,a:.212,s:1.07})])
export const ikoiwaNear=z=>z>4&&z<48
export function decodeIkoiwa(buffer){
  if(buffer.byteLength<40||buffer.byteLength>190000)throw Error('Ikoiwa byte size')
  const v=new DataView(buffer),n=v.getUint32(4,true),m=v.getUint32(8,true)
  if(v.getUint32(0)!==0x594b4931||n<16||n>6200||m<12||m%3||m>30000||
    v.byteLength!==12+18*n+2*m)throw Error('Ikoiwa header')
  const vertices=new Float32Array(n*STRIDE),indices=new Uint32Array(m)
  let p=12
  for(let i=0;i<n;i++,p+=18){
    const [x,y,z]=[0,2,4].map(k=>v.getInt16(p+k,true)*.001)
    const N=[6,8,10].map(k=>v.getInt16(p+k,true)),s=Math.hypot(...N),kind=v.getUint8(p+12)
    if(Math.max(Math.abs(x),Math.abs(z))>4.46||Math.abs(y)>2.21||s<10000||![42,43,58,66].includes(kind))throw Error('Ikoiwa vertex')
    vertices.set([x,y,z,...N.map(d=>d/s),kind,v.getUint8(p+13)/255,
      v.getUint16(p+14,true)/65535,v.getUint16(p+16,true)/65535],i*STRIDE)
  }
  for(let i=0;i<m;i++,p+=2){
    const k=v.getUint16(p,true)
    if(k>=n)throw Error('Ikoiwa index')
    indices[i]=k
  }
  return {vertices,indices}
}
export function placeIkoiwa(mesh,site,groundY){
  const {vertices,indices}=mesh,c=Math.cos(site.a),s=Math.sin(site.a),copy=new Float32Array(vertices)
  const x0=path(site.z)+site.d,y0=groundY(x0,site.z)
  for(let i=0;i<vertices.length;i+=STRIDE){
    const [x,y,z,nx,ny,nz]=vertices.subarray(i,i+6)
    const zz=site.z+site.s*(s*x+c*z),xx=path(zz)+site.d+site.s*(c*x-s*z)
    const g=groundY(xx,zz),foot=y0+(g-y0)*(1.-.68*Math.min(1.,Math.max(0.,y)*.90))
    copy.set([xx,foot+y*site.s-.128,zz,nx*c-nz*s,ny,nx*s+nz*c],i)
  }
  return {vertices:copy,indices}
}
export async function loadIkoiwa(){
  try{
    const r=await fetch(new URL('./flora/ikoiwa.yki?v=20261219.1',import.meta.url))
    return r.ok?decodeIkoiwa(await r.arrayBuffer()):null
  }catch{return null}
}
