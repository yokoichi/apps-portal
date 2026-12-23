import {path} from './trail.js?v=7'
const STRIDE=10
export const yakusugiNear=z=>z>112&&z<267
export const yakusugiChunk=(i,span)=>
  i===Math.floor(162/span)||i===Math.floor(244/span)


export function placeYakusugi(data,kind,groundY){
  const {vertices,indices}=data[kind],copy=new Float32Array(vertices)
  const z0=kind===0?162:244,d=kind===0?-.036:-3.26,theta=kind===0?0:.27
  const c=Math.cos(theta),s=Math.sin(theta),origin=groundY(path(z0)+d,z0)
  for(let i=0;i<vertices.length;i+=STRIDE){
    const [x,y,z,nx,ny,nz]=vertices.subarray(i,i+6)
    const zz=z0+s*x+c*z,xx=path(zz)+d+c*x-s*z
    const drape=1.-.96*Math.min(1.,Math.max(0.,y)/1.8)
    const h=y*(kind===0?1.041:1.)+(groundY(xx,zz)-origin)*drape+origin-.044
    copy.set([xx,h,zz,nx*c-nz*s,ny,nx*s+nz*c],i)
  }
  return {vertices:copy,indices}
}
export function decodeYakusugi(bytes) {
  const v=new DataView(bytes)
  if(v.byteLength<36||v.byteLength>1150000||v.getUint32(0)!==0x594b5332||
    v.getUint16(4,true)!==2||v.getUint16(6,true)!==18)throw Error('Yakusugi header')
  const data=[];let p=8
  for(let j=0;j<2;j++) {
    if(p+8>v.byteLength)throw Error('Yakusugi mesh header')
    const n=v.getUint32(p,true),m=v.getUint32(p+4,true);p+=8
    if(!n||n>30000||m<3||m>90000||m%3||p+n*18+m*2>v.byteLength)throw Error('Yakusugi size')
    const vertices=new Float32Array(n*STRIDE),indices=new Uint32Array(m)
    for(let k=0;k<n;k++,p+=18) {
      const xyz=[0,2,4].map(i=>v.getInt16(p+i,true)/1000)
      const normal=[6,8,10].map(i=>v.getInt16(p+i,true)),mag=Math.hypot(...normal),kind=v.getUint8(p+12)
      if(Math.abs(xyz[0])>10.8||Math.abs(xyz[2])>9.0||xyz[1]<-1.26||xyz[1]>19.4||mag<10000||![54,44,43,64].includes(kind))throw Error('Yakusugi vertex')
      vertices.set([...xyz,...normal.map(x=>x/mag),kind,v.getUint8(p+13)/255,
        v.getUint16(p+14,true)/65535,v.getUint16(p+16,true)/65535],k*STRIDE)
    }
    for(let k=0;k<m;k++,p+=2){
      const i=v.getUint16(p,true)
      if(i>=n)throw Error('Yakusugi index')
      indices[k]=i
    }
    data.push({vertices,indices})
  }
  if(p!==v.byteLength)throw Error('Yakusugi extra bytes')
  return data
}

export async function unpackYakusugi(buffer){
  if(typeof DecompressionStream!=='function'||buffer.byteLength<20||
     buffer.byteLength>700000)throw Error('Compressed Yakusugi size')
  const h=new DataView(buffer)
  const expected=h.getUint32(4,true)
  if(h.getUint32(0)!==0x594b5a32||expected<36||expected>1150000)throw Error('Compressed Yakusugi header')
  const raw=new Uint8Array(expected),stream=new Blob([new Uint8Array(buffer,8)]).stream()
    .pipeThrough(new DecompressionStream('deflate'))
  const reader=stream.getReader()
  let offset=0
  try{
    while(true){
      const result=await reader.read()
      if(result.done)break
      if(offset+result.value.length>expected){
        await reader.cancel()
        throw Error('Compressed Yakusugi overflow')
      }
      raw.set(result.value,offset)
      offset+=result.value.length
    }
  }finally{reader.releaseLock()}
  if(offset!==expected)throw Error('Compressed Yakusugi truncated')
  return decodeYakusugi(raw.buffer)
}
export async function loadYakusugi(){
  try{
    if(typeof DecompressionStream!=='function')return null
    const r=await fetch(new URL('./flora/yakusugi-history.ykz?v=20261224.1',import.meta.url))
    return r.ok?await unpackYakusugi(await r.arrayBuffer()):null
  }catch{return null}
}
