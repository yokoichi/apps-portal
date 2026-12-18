import {path} from './trail.js?v=7'
const STRIDE=10
export const namedTreesNear=z=>z>307&&z<421
export const namedTreesChunk=(i,span)=>i===Math.floor(356/span)||i===Math.floor(390/span)
export const namedTreeSites=Object.freeze([
  [354.8,-4.11,.14,.88],[358.6,-3.52,.38,.90],[389.6,3.40,.032,.92]
].map(Object.freeze))
export function placeNamedTree(pack,index,groundY){
  const {vertices,indices}=pack[index],copy=new Float32Array(vertices)
  const [Z,D,angle,scale]=namedTreeSites[index],cx=path(Z)+D,origin=groundY(cx,Z)
  const c=Math.cos(angle),s=Math.sin(angle)
  for(let i=0;i<vertices.length;i+=STRIDE){
    const [x,y,z,nx,ny,nz]=vertices.subarray(i,i+6)
    const zz=Z+(x*s+z*c)*scale,xx=path(zz)+D+(x*c-z*s)*scale
    const d=1.-.89*Math.min(1,Math.max(0,y)*.47)
    const yy=origin+(groundY(xx,zz)-origin)*d+y*scale-.079
    copy.set([xx,yy,zz,nx*c-nz*s,ny,nx*s+nz*c],i)
  }
  return {vertices:copy,indices}
}
export function namedTreePlaque(m,z,d,label,groundY){
  const x=path(z)+d,y=groundY(x,z)
  const S=label===67?.71:.66
  for(const q of [-1,1]){
    const xx=x+q*S*.36
    const ground=groundY(xx,z+.059)
    m.box([xx,(y+.77+ground-.18)*.5,z+.059],.076,y+.77-ground+.18,.081,3,.78)
  }
  m.box([x,y+.765,z],S,.29,.084,3,.86)
  const q=z-.047
  m.rect([x-S*.492,y+.626,q],[x+S*.492,y+.628,q],
         [x+S*.492,y+.903,q],[x-S*.492,y+.907,q],label,.89)
}
export function decodeNamedTrees(bytes) {
  const v=new DataView(bytes)
  if(v.byteLength<36||v.byteLength>1450000||v.getUint32(0)!==0x594b5333||
    v.getUint16(4,true)!==3||v.getUint16(6,true)!==18)throw Error('NamedTrees header')
  const data=[];let p=8
  for(let j=0;j<3;j++) {
    if(p+8>v.byteLength)throw Error('NamedTrees mesh header')
    const n=v.getUint32(p,true),m=v.getUint32(p+4,true);p+=8
    if(!n||n>30000||m<3||m>90000||m%3||p+n*18+m*2>v.byteLength)throw Error('NamedTrees size')
    const vertices=new Float32Array(n*STRIDE),indices=new Uint32Array(m)
    for(let k=0;k<n;k++,p+=18) {
      const xyz=[0,2,4].map(i=>v.getInt16(p+i,true)/1000)
      const normal=[6,8,10].map(i=>v.getInt16(p+i,true)),mag=Math.hypot(...normal),kind=v.getUint8(p+12)
      if(Math.abs(xyz[0])>10.8||Math.abs(xyz[2])>9.0||xyz[1]<-1.26||xyz[1]>19.4||mag<10000||![37,44,54,55,64,69].includes(kind))throw Error('NamedTrees vertex')
      vertices.set([...xyz,...normal.map(x=>x/mag),kind,v.getUint8(p+13)/255,
        v.getUint16(p+14,true)/65535,v.getUint16(p+16,true)/65535],k*STRIDE)
    }
    for(let k=0;k<m;k++,p+=2){
      const i=v.getUint16(p,true)
      if(i>=n)throw Error('NamedTrees index')
      indices[k]=i
    }
    data.push({vertices,indices})
  }
  if(p!==v.byteLength)throw Error('NamedTrees extra bytes')
  return data
}

export async function unpackNamedTrees(buffer){
  if(typeof DecompressionStream!=='function'||buffer.byteLength<20||
     buffer.byteLength>740000)throw Error('Compressed NamedTrees size')
  const h=new DataView(buffer)
  const expected=h.getUint32(4,true)
  if(h.getUint32(0)!==0x594b5a33||expected<36||expected>1450000)throw Error('Compressed NamedTrees header')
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
        throw Error('Compressed NamedTrees overflow')
      }
      raw.set(result.value,offset)
      offset+=result.value.length
    }
  }finally{reader.releaseLock()}
  if(offset!==expected)throw Error('Compressed NamedTrees truncated')
  return decodeNamedTrees(raw.buffer)
}
export async function loadNamedTrees(){
  try{
    if(typeof DecompressionStream!=='function')return null
    const r=await fetch(new URL('./flora/named-yakusugi.ykz?v=20261218.3',import.meta.url))
    return r.ok?await unpackNamedTrees(await r.arrayBuffer()):null
  }catch{return null}
}
