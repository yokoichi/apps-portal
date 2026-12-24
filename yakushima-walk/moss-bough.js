import {path,floor,limit} from './trail.js?v=7'
const STRIDE=10
const layout=[
  [286.45,4.74,0,-.19,.92],
  [320.22,-4.75,1,.71,.84]
]
export const mossBoughSites=Object.freeze(layout.map(([z,d,kind,a,s])=>Object.freeze({z,d,kind,a,s})))
export const mossBoughNear=z=>z>261&&z<346
export function decodeMossBoughs(bytes) {
  const v=new DataView(bytes)
  if(v.byteLength<36||v.byteLength>1450000||v.getUint32(0)!==0x594b4131||
    v.getUint16(4,true)!==2||v.getUint16(6,true)!==18)throw Error('Moss bough header')
  const data=[];let p=8
  for(let j=0;j<2;j++) {
    if(p+8>v.byteLength)throw Error('Moss bough mesh header')
    const n=v.getUint32(p,true),m=v.getUint32(p+4,true);p+=8
    if(!n||n>30000||m<3||m>90000||m%3||p+n*18+m*2>v.byteLength)throw Error('Moss bough size')
    const vertices=new Float32Array(n*STRIDE),indices=new Uint32Array(m)
    for(let k=0;k<n;k++,p+=18) {
      const xyz=[0,2,4].map(i=>v.getInt16(p+i,true)/1000)
      const normal=[6,8,10].map(i=>v.getInt16(p+i,true)),mag=Math.hypot(...normal),kind=v.getUint8(p+12)
      if(Math.abs(xyz[0])>10.8||Math.abs(xyz[2])>9.0||xyz[1]<-1.26||xyz[1]>15.3||mag<10000||![54,44,43].includes(kind))throw Error('Moss bough vertex')
      vertices.set([...xyz,...normal.map(x=>x/mag),kind,v.getUint8(p+13)/255,
        v.getUint16(p+14,true)/65535,v.getUint16(p+16,true)/65535],k*STRIDE)
    }
    for(let k=0;k<m;k++,p+=2){
      const i=v.getUint16(p,true)
      if(i>=n)throw Error('Moss bough index')
      indices[k]=i
    }
    data.push({vertices,indices})
  }
  if(p!==v.byteLength)throw Error('Moss bough extra bytes')
  return data
}

export function placeMossBough(pack,site,groundY){
  const {vertices,indices}=pack[site.kind],placed=new Float32Array(vertices)
  const c=Math.cos(site.a),s=Math.sin(site.a),center=path(site.z)+site.d,root=groundY(center,site.z)
  for(let i=0;i<vertices.length;i+=STRIDE){
    const [x,y,z,nx,ny,nz]=vertices.subarray(i,i+6)
    const xx=center+(x*c-z*s)*site.s,zz=site.z+(x*s+z*c)*site.s
    // Fix the stems on the mesh below them; leave the tall leaf crowns
    // upright rather than slanting every leaflet along the bank.
    const w=1.-.90*Math.min(1,Math.max(0,y)*.39)
    const yy=root+(groundY(xx,zz)-root)*w+y*site.s-.032
    placed.set([xx,yy,zz,nx*c-nz*s,ny,nx*s+nz*c],i)
  }
  const mesh={vertices:placed,indices}
  if(pack.pendant){
    let seed=81241
    const random=key=>{
      let s=key>>>0
      return ()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
    }
    return pack.pendant.attachPendantBough(mesh,site,{path,floor,limit,groundY,random})
  }
  return mesh
}

export async function unpackMossBoughs(buffer){
  if(typeof DecompressionStream!=='function'||buffer.byteLength<20||
     buffer.byteLength>840000)throw Error('Compressed moss bough size')
  const h=new DataView(buffer)
  const expected=h.getUint32(4,true)
  if(h.getUint32(0)!==0x594b5a31||expected<36||expected>1450000)throw Error('Compressed moss bough header')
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
        throw Error('Compressed moss bough overflow')
      }
      raw.set(result.value,offset)
      offset+=result.value.length
    }
  }finally{reader.releaseLock()}
  if(offset!==expected)throw Error('Compressed moss bough truncated')
  return decodeMossBoughs(raw.buffer)
}
export async function loadMossBoughs(){
  try{
    if(typeof DecompressionStream!=='function')return null
    const r=await fetch(new URL('./flora/moss-boughs.ykz?v=20261224.1',import.meta.url))
    if(!r.ok)return null
    const data=await unpackMossBoughs(await r.arrayBuffer())
    try{data.pendant=await import('./pendant-moss.js?v=20261224.1')}catch{/* Original bough remains usable. */}
    return data
  }catch{return null}
}
