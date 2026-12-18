// Smooth copper bark and the large burl along the stone trail.
import {path} from './trail.js?v=7'
const STRIDE=10
export const himesharaSites=Object.freeze([Object.freeze({z:103.66,d:-3.54,a:-.13,s:.94})])
export const himesharaNear=z=>z>68&&z<123
export function decodeHimeshara(buffer){
  if(buffer.byteLength<40||buffer.byteLength>320000)throw Error('Himeshara byte size')
  const v=new DataView(buffer),n=v.getUint32(4,true),m=v.getUint32(8,true)
  if(v.getUint32(0)!==0x594b4832||n<16||n>12500||m<12||m%3||m>49000||
    v.byteLength!==12+18*n+2*m)throw Error('Himeshara header')
  const vertices=new Float32Array(n*STRIDE),indices=new Uint32Array(m)
  let p=12
  for(let i=0;i<n;i++,p+=18){
    const [x,y,z]=[0,2,4].map(k=>v.getInt16(p+k,true)*.001)
    const N=[6,8,10].map(k=>v.getInt16(p+k,true)),s=Math.hypot(...N),kind=v.getUint8(p+12)
    if(Math.max(Math.abs(x),Math.abs(z))>4.46||y<-.51||y>15.3||s<10000||![42,43,54,70,71].includes(kind))throw Error('Himeshara vertex')
    vertices.set([x,y,z,...N.map(d=>d/s),kind,v.getUint8(p+13)/255,
      v.getUint16(p+14,true)/65535,v.getUint16(p+16,true)/65535],i*STRIDE)
  }
  for(let i=0;i<m;i++,p+=2){
    const k=v.getUint16(p,true)
    if(k>=n)throw Error('Himeshara index')
    indices[i]=k
  }
  return {vertices,indices}
}
export function placeHimeshara(mesh,site,groundY){
  const {vertices,indices}=mesh,c=Math.cos(site.a),s=Math.sin(site.a),copy=new Float32Array(vertices)
  const x0=path(site.z)+site.d,y0=groundY(x0,site.z)
  for(let i=0;i<vertices.length;i+=STRIDE){
    const [x,y,z,nx,ny,nz]=vertices.subarray(i,i+6)
    const zz=site.z+site.s*(s*x+c*z),xx=path(zz)+site.d+site.s*(c*x-s*z)
    const g=groundY(xx,zz),foot=y0+(g-y0)*(1.-.91*Math.min(1.,Math.max(0.,y)*.59))
    copy.set([xx,foot+y*site.s-.077,zz,nx*c-nz*s,ny,nx*s+nz*c],i)
  }
  return {vertices:copy,indices}
}
export async function loadHimeshara(){
  try{
    const r=await fetch(new URL('./flora/himeshara.ykh?v=20261218.3',import.meta.url))
    return r.ok?decodeHimeshara(await r.arrayBuffer()):null
  }catch{return null}
}
