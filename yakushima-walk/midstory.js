import {path} from './trail.js?v=7'
const STRIDE=10
const layout=[
 [24.9,4.62,1,.47,.83], [38.6,5.03,0,4.45,1.18],
 [47.4,6.35,2,-.81,1.01], [95.1,-4.91,1,2.63,1.07],

 [106.3,-6.24,0,.48,1.04],[115.8,-6.70,2,1.3,1.05],
 [176.9,-6.10,1,1.6,1.01],[186.4,5.71,2,-2.4,.96],
 [258.7,-5.93,0,-.3,.98],[264.6,6.96,2,4.8,1.06],
 [272.5,-5.34,1,.24,1.03],[277.7,7.68,2,1.3,1.10],
 [285.68,5.78,0,2.3,1.16],[288.8,-5.39,1,.9,1.05],
 [292.4,5.20,2,1.2,.97],[298.9,5.58,0,.6,1.00],
 [305.2,-6.44,1,2.3,1.06],[310.1,5.42,2,3.31,.93],
 [321.0,5.18,1,1.9,.91],[343.4,-5.18,0,.32,1.08],
 [359.5,5.38,2,1.83,1.05],[458.5,5.22,1,.94,.97],
 [486.1,-5.74,0,-.6,1.01],[511.2,5.18,1,1.17,1.02],
 [525.1,-5.02,2,1.60,.94]
]
export const sites=Object.freeze(layout.map(([z,d,kind,a,s])=>Object.freeze({z,d,kind,a,s})))
export const midstoryNear=z=>sites.some(site=>Math.abs(z-site.z)<23)
export function decodeMidstory(bytes) {
  const v=new DataView(bytes)
  if(v.byteLength<36||v.byteLength>950000||v.getUint32(0)!==0x594b4d32||
    v.getUint16(4,true)!==3||v.getUint16(6,true)!==18)throw Error('Midstory header')
  const data=[];let p=8
  for(let j=0;j<3;j++) {
    if(p+8>v.byteLength)throw Error('Midstory mesh header')
    const n=v.getUint32(p,true),m=v.getUint32(p+4,true);p+=8
    if(!n||n>14500||m<3||m>43000||m%3||p+n*18+m*2>v.byteLength)throw Error('Midstory size')
    const vertices=new Float32Array(n*STRIDE),indices=new Uint32Array(m)
    for(let k=0;k<n;k++,p+=18) {
      const xyz=[0,2,4].map(i=>v.getInt16(p+i,true)/1000)
      const normal=[6,8,10].map(i=>v.getInt16(p+i,true)),mag=Math.hypot(...normal),kind=v.getUint8(p+12)
      if(xyz.some(x=>Math.abs(x)>5.8)||mag<10000||![54,42,51].includes(kind))throw Error('Midstory vertex')
      vertices.set([...xyz,...normal.map(x=>x/mag),kind,v.getUint8(p+13)/255,
        v.getUint16(p+14,true)/65535,v.getUint16(p+16,true)/65535],k*STRIDE)
    }
    for(let k=0;k<m;k++,p+=2){
      const i=v.getUint16(p,true)
      if(i>=n)throw Error('Midstory index')
      indices[k]=i
    }
    data.push({vertices,indices})
  }
  if(p!==v.byteLength)throw Error('Midstory extra bytes')
  return data
}

export function placeMidstory(pack,site,groundY){
  const {vertices,indices}=pack[site.kind],placed=new Float32Array(vertices)
  const c=Math.cos(site.a),s=Math.sin(site.a),center=path(site.z)+site.d,root=groundY(center,site.z)
  for(let i=0;i<vertices.length;i+=STRIDE){
    const [x,y,z,nx,ny,nz]=vertices.subarray(i,i+6)
    const xx=center+(x*c-z*s)*site.s,zz=site.z+(x*s+z*c)*site.s
    // Fix the stems on the mesh below them; leave the tall leaf crowns
    // upright rather than slanting every leaflet along the bank.
    const w=1.-.85*Math.min(1,Math.max(0,y)*.65)
    const yy=root+(groundY(xx,zz)-root)*w+y*site.s-.032
    placed.set([xx,yy,zz,nx*c-nz*s,ny,nx*s+nz*c],i)
    if(pack.detail&&placed[i+6]===54)placed[i+6]=89
  }
  return {vertices:placed,indices}
}
export async function unpackMidstoryDetail(buffer){
  if(typeof DecompressionStream!=='function'||buffer.byteLength<16||buffer.byteLength>630000)throw Error('Midstory detail bounds')
  const header=new DataView(buffer),len=header.getUint32(4)
  if(header.getUint32(0)!==0x594b4d44||len<36||len>950000)throw Error('Midstory detail header')
  const result=new Uint8Array(len),stream=new Blob([new Uint8Array(buffer,8)]).stream().pipeThrough(new DecompressionStream('deflate'))
  const reader=stream.getReader();let pos=0
  try{
    for(;;){const {value,done}=await reader.read();if(done)break
      if(pos+value.length>len){await reader.cancel();throw Error('Midstory detail overflow')}
      result.set(value,pos);pos+=value.length
    }
  }finally{reader.releaseLock()}
  if(pos!==len)throw Error('Midstory detail truncated')
  const data=decodeMidstory(result.buffer);data.detail=true;return data
}
export async function loadMidstory(){
  if(typeof DecompressionStream==='function'){
    try{
      const r=await fetch(new URL('./flora/midstory-detail.ykz?v=20261224.2',import.meta.url))
      if(r.ok)return await unpackMidstoryDetail(await r.arrayBuffer())
    }catch{/* Original three models remain available on failure. */}
  }
  return loadCompactMidstory()
}
let compactTask=null
export function loadCompactMidstory(){
  if(!compactTask)compactTask=fetch(new URL('./flora/midstory.ykm?v=1',import.meta.url))
    .then(async r=>r.ok?decodeMidstory(await r.arrayBuffer()):null).catch(()=>null)
  return compactTask
}
