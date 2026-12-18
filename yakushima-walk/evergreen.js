// Framing shrubs for the transition between the ravine and the deeper
// evergreen understory. Original Blender geometry, never card silhouettes.
import {path} from './trail.js?v=7'
const STRIDE=10
const layout=[
 [10.9,2.04,0,-.51,.92],[15.9,2.61,1,1.16,.93],
 [28.1,2.98,0,-.76,1.12],[40.6,3.50,1,-.95,.94],[45.5,3.70,0,.76,.86],
 [31.8,-10.73,1,.39,1.22],[35.5,-10.91,0,2.61,1.43],
 [37.8,-12.08,1,.74,1.36],[42.7,-12.19,0,2.12,1.39],
 [45.8,-14.09,1,1.75,1.31],[47.3,-12.82,0,1.31,1.47],
 [50.2,-14.01,1,1.71,1.38],
 [54.2,3.01,0,-1.08,.97],[59.5,8.83,1,.55,1.02],[59.0,-14.6,0,1.31,1.39],
 [61.1,-13.27,1,1.32,1.25],[63.6,-11.89,0,1.21,1.23],
 [66.4,10.3,0,.56,1.29],[70.6,-13.64,1,.86,1.31],
 [74.7,13.3,1,1.35,1.47],[79.4,-10.44,0,.67,1.19],
 [84.3,-9.3,1,1.22,1.29],[86.3,14.8,0,2.02,1.15],[91.55,-4.45,1,2.22,1.01],
 [103.2,-3.96,0,1.18,.99],[117.7,-3.65,1,2.2,.95],[143.8,3.34,0,.92,1.04],
 [159.8,-3.73,0,.56,.93],[192.1,3.07,1,1.70,1.09],
 [232.5,-3.08,0,2.67,.86],[242.8,3.26,1,1.52,1.08],
 [269.8,-3.58,1,.65,1.06],[279.2,2.74,0,-1.1,1.01],[286.9,-3.13,1,.28,.94],
 [296.65,4.60,0,2.56,1.01],[310.3,-3.48,0,-1.23,.92],
 [353.12,-3.67,1,1.35,.92],[388.7,3.46,0,-.84,.87],
 [433.8,-2.94,1,2.04,.86],[461.2,3.12,0,1.51,.88],[484.8,-2.92,0,1.79,.82],
 [504.2,3.45,1,-2.1,.78],[525.7,-3.27,1,1.58,.74]
]
export const evergreenSites=Object.freeze(layout.map(([z,d,kind,a,s])=>Object.freeze({z,d,kind,a,s})))
export const evergreenNear=z=>z>6&&z<538&&evergreenSites.some(p=>Math.abs(p.z-z)<20)
export function decodeEvergreen(bytes) {
  const v=new DataView(bytes)
  if(v.byteLength<36||v.byteLength>280000||v.getUint32(0)!==0x594b4231||
    v.getUint16(4,true)!==2||v.getUint16(6,true)!==18)throw Error('Evergreen header')
  const data=[];let p=8
  for(let j=0;j<2;j++) {
    if(p+8>v.byteLength)throw Error('Evergreen mesh header')
    const n=v.getUint32(p,true),m=v.getUint32(p+4,true);p+=8
    if(!n||n>7200||m<3||m>26000||m%3||p+n*18+m*2>v.byteLength)throw Error('Evergreen size')
    const vertices=new Float32Array(n*STRIDE),indices=new Uint32Array(m)
    for(let k=0;k<n;k++,p+=18) {
      const xyz=[0,2,4].map(i=>v.getInt16(p+i,true)/1000)
      const normal=[6,8,10].map(i=>v.getInt16(p+i,true)),mag=Math.hypot(...normal),kind=v.getUint8(p+12)
      if(xyz.some(x=>Math.abs(x)>2.9)||mag<10000||![54,58,42,51].includes(kind))throw Error('Evergreen vertex')
      vertices.set([...xyz,...normal.map(x=>x/mag),kind,v.getUint8(p+13)/255,
        v.getUint16(p+14,true)/65535,v.getUint16(p+16,true)/65535],k*STRIDE)
    }
    for(let k=0;k<m;k++,p+=2){
      const i=v.getUint16(p,true)
      if(i>=n)throw Error('Evergreen index')
      indices[k]=i
    }
    data.push({vertices,indices})
  }
  if(p!==v.byteLength)throw Error('Evergreen extra bytes')
  return data
}

export function placeEvergreen(pack,site,groundY){
  const {vertices,indices}=pack[site.kind],placed=new Float32Array(vertices)
  const c=Math.cos(site.a),s=Math.sin(site.a),center=path(site.z)+site.d,root=groundY(center,site.z)
  for(let i=0;i<vertices.length;i+=STRIDE){
    const [x,y,z,nx,ny,nz]=vertices.subarray(i,i+6)
    const xx=center+(x*c-z*s)*site.s,zz=site.z+(x*s+z*c)*site.s
    // Fix the stems on the mesh below them; leave the tall leaf crowns
    // upright rather than slanting every leaflet along the bank.
    const w=1.-.72*Math.min(1,Math.max(0,y))
    const yy=root+(groundY(xx,zz)-root)*w+y*site.s-.032
    placed.set([xx,yy,zz,nx*c-nz*s,ny,nx*s+nz*c],i)
  }
  return {vertices:placed,indices}
}
export async function loadEvergreen(){
  try{
    const r=await fetch(new URL('./flora/evergreen-shrubs.ykb?v=20261218.3',import.meta.url))
    return r.ok?decodeEvergreen(await r.arrayBuffer()):null
  }catch{return null}
}
