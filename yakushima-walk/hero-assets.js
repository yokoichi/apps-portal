// Small original Blender mesh. No external loader: 18-byte quantized vertex
// records and 16-bit indices in the scan-free YKH1 format.
import {path,floor} from './trail.js?v=7'

export const HERO_Z=285.16
export const heroSite=[path(HERO_Z)-3.26,floor(HERO_Z)-.19,HERO_Z]
export const heroNear=z=>z>=244&&z<=324
const STRIDE=10,record=18,header=16,magic=0x594b4831

export function decodeHero(buffer,position=heroSite){
  if(!(buffer instanceof ArrayBuffer)||buffer.byteLength<header||buffer.byteLength>200000)
    throw Error('YKH1 byte size')
  const data=new DataView(buffer)
  if(data.getUint32(0)!==magic||data.getUint16(4,true)!==record||data.getUint16(6,true)!==1)
    throw Error('YKH1 format')
  const count=data.getUint32(8,true),indicesCount=data.getUint32(12,true)
  if(!count||count>12000||indicesCount<3||indicesCount%3!==0||indicesCount>27000||
    header+count*record+indicesCount*2!==buffer.byteLength)
    throw Error('YKH1 counts')
  const vertices=new Float32Array(count*STRIDE),indices=new Uint32Array(indicesCount)
  for(let i=0;i<count;i++){
    const p=header+i*record,k=i*STRIDE
    const x=data.getInt16(p,true)*.001,y=data.getInt16(p+2,true)*.001,z=data.getInt16(p+4,true)*.001
    if(Math.abs(x)>3.0||Math.abs(z)>3.0||y<-.9||y>3.3)throw Error('YKH1 bounds')
    vertices[k]=x+position[0];vertices[k+1]=y+position[1];vertices[k+2]=z+position[2]
    const a=data.getInt16(p+6,true),b=data.getInt16(p+8,true),c=data.getInt16(p+10,true)
    const mag=Math.hypot(a,b,c)
    if(mag<10000)throw Error('YKH1 normal')
    vertices[k+3]=a/mag;vertices[k+4]=b/mag;vertices[k+5]=c/mag
    const kind=data.getUint8(p+12)
    if(kind!==41&&kind!==42&&kind!==43)throw Error('YKH1 material')
    vertices[k+6]=kind;vertices[k+7]=data.getUint8(p+13)/255
    vertices[k+8]=data.getUint16(p+14,true)/65535
    vertices[k+9]=data.getUint16(p+16,true)/65535
  }
  for(let i=0,p=header+count*record;i<indicesCount;i++,p+=2){
    const j=data.getUint16(p,true)
    if(j>=count)throw Error('YKH1 index')
    indices[i]=j
  }
  return {vertices,indices}
}

export async function loadHero(){
  try{
    const r=await fetch(new URL('./hero/moss-roots.ykm?v=1',import.meta.url))
    if(!r.ok)return null
    return decodeHero(await r.arrayBuffer())
  }catch{return null}
}
