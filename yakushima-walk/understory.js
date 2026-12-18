import {path} from './trail.js?v=7'
const STRIDE=10
const layout=[
  [124.1, -3.02,2, 1.2,.97], [126.8, 3.88,0,-.3,.91],
  [132.3,4.96,1, 2.2,1.19], [136.8,-3.47,1, 2.2,1.12], [142.9, 3.28,2, .3,1.22], [145.2,-3.02,0,.8,1.04],
  [271.3, 3.44,2,1.1,1.08], [275.9,-3.16,0,2.3,1.05],
  [282.5, 2.15,1,-1.2,1.24], [282.9, 3.04,2,2.6,1.22], [284.3, 1.98,0,.34,1.06],
  [285.3,-2.37,1,1.18,1.26], [286.2,-1.84,2,.71,.98], [285.4, 3.84,1,.86,1.48],
  [287.3,-2.76,2,-.2,1.16], [290.1, 2.22,0,.43,1.12], [289.8,1.89,2,1.54,1.14],
  [291.7, 5.02,1,2.72,1.34], [294.1,-3.25,2,2.08,.94],
  [298.0, 3.95,1,1.26,1.10], [302.3,-3.80,0,2.3,1.20],
  [307.4, 3.06,2,.8,.91], [476.1, -2.76,2,1.9,.95],
  [485.7,2.97,0,-1.8,1.09], [514.3,-2.91,1,2.01,1.04]
]
export const understorySites=Object.freeze(layout.map(([z,d,kind,a,s])=>Object.freeze({z,d,kind,a,s})))
export const understoryNear=z=>understorySites.some(site=>Math.abs(z-site.z)<23)
export function unpackUnderstory(bytes) {
  const v=new DataView(bytes)
  if(v.byteLength<36||v.byteLength>190000||v.getUint32(0)!==0x594b5531||
    v.getUint16(4,true)!==3||v.getUint16(6,true)!==18)throw Error('Understory header')
  const data=[];let p=8
  for(let j=0;j<3;j++) {
    if(p+8>v.byteLength)throw Error('Understory mesh header')
    const n=v.getUint32(p,true),m=v.getUint32(p+4,true);p+=8
    if(!n||n>5400||m<3||m>10197||m%3||p+n*18+m*2>v.byteLength)throw Error('Understory size')
    const vertices=new Float32Array(n*STRIDE),indices=new Uint32Array(m)
    for(let k=0;k<n;k++,p+=18) {
      const xyz=[0,2,4].map(i=>v.getInt16(p+i,true)/1000)
      const normal=[6,8,10].map(i=>v.getInt16(p+i,true)),mag=Math.hypot(...normal),kind=v.getUint8(p+12)
      if(xyz.some(x=>Math.abs(x)>2.2)||mag<10000||![54,49,51].includes(kind))throw Error('Understory vertex')
      vertices.set([...xyz,...normal.map(x=>x/mag),kind,v.getUint8(p+13)/255,
        v.getUint16(p+14,true)/65535,v.getUint16(p+16,true)/65535],k*STRIDE)
    }
    for(let k=0;k<m;k++,p+=2){
      const i=v.getUint16(p,true)
      if(i>=n)throw Error('Understory index')
      indices[k]=i
    }
    data.push({vertices,indices})
  }
  if(p!==v.byteLength)throw Error('Understory extra bytes')
  return data
}

export function placeUnderstory(pack,site,groundY){
  const {vertices,indices}=pack[site.kind],placed=new Float32Array(vertices)
  const c=Math.cos(site.a),s=Math.sin(site.a),center=path(site.z)+site.d,root=groundY(center,site.z)
  for(let i=0;i<vertices.length;i+=STRIDE){
    const [x,y,z,nx,ny,nz]=vertices.subarray(i,i+6)
    const xx=center+(x*c-z*s)*site.s,zz=site.z+(x*s+z*c)*site.s
    // Fix the stems on the mesh below them; leave the tall leaf crowns
    // upright rather than slanting every leaflet along the bank.
    const w=.70-.34*Math.min(1,Math.max(0,y))
    const yy=root+(groundY(xx,zz)-root)*w+y*site.s-.032
    placed.set([xx,yy,zz,nx*c-nz*s,ny,nx*s+nz*c],i)
  }
  return {vertices:placed,indices}
}
export async function loadUnderstory(){
  try{
    const r=await fetch(new URL('./flora/understory.yku?v=3',import.meta.url))
    return r.ok?unpackUnderstory(await r.arrayBuffer()):null
  }catch{return null}
}
