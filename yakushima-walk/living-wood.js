import {path} from './trail.js?v=7'
const STRIDE=10
const layout=[
 [108.6,-4.96,0,-.62,.89],
 [244.8,5.90,1,1.3,.88],
 [278.7,-5.86,0,.64,1.00],
 [287.5,6.46,1,-1.56,1.02],
 [321.8,-5.45,1,1.76,.90],
 [365.8,6.88,0,-1.44,1.11],
 [419.92,-4.84,2,.12,.91],
 [468.6,5.91,1,.58,.94],
 [517.4,-5.53,0,1.67,.87]
]
export const livingSites=Object.freeze(layout.map(([z,d,kind,a,s])=>Object.freeze({z,d,kind,a,s})))
export const livingNear=z=>livingSites.some(site=>Math.abs(z-site.z)<23)
export function decodeLivingWood(bytes) {
  const v=new DataView(bytes)
  if(v.byteLength<36||v.byteLength>395000||v.getUint32(0)!==0x594b4734||
    v.getUint16(4,true)!==3||v.getUint16(6,true)!==18)throw Error('Living woodland header')
  const data=[];let p=8
  for(let j=0;j<3;j++) {
    if(p+8>v.byteLength)throw Error('Living woodland mesh header')
    const n=v.getUint32(p,true),m=v.getUint32(p+4,true);p+=8
    if(!n||n>7600||m<3||m>22497||m%3||p+n*18+m*2>v.byteLength)throw Error('Living woodland size')
    const vertices=new Float32Array(n*STRIDE),indices=new Uint32Array(m)
    for(let k=0;k<n;k++,p+=18) {
      const xyz=[0,2,4].map(i=>v.getInt16(p+i,true)/1000)
      const normal=[6,8,10].map(i=>v.getInt16(p+i,true)),mag=Math.hypot(...normal),kind=v.getUint8(p+12)
      if(Math.abs(xyz[0])>6.8||Math.abs(xyz[2])>6.8||xyz[1]<-.83||xyz[1]>16.4||mag<10000||![54,42,43,79].includes(kind))throw Error('Living woodland vertex')
      vertices.set([...xyz,...normal.map(x=>x/mag),kind,v.getUint8(p+13)/255,
        v.getUint16(p+14,true)/65535,v.getUint16(p+16,true)/65535],k*STRIDE)
    }
    for(let k=0;k<m;k++,p+=2){
      const i=v.getUint16(p,true)
      if(i>=n)throw Error('Living woodland index')
      indices[k]=i
    }
    data.push({vertices,indices})
  }
  if(p!==v.byteLength)throw Error('Living woodland extra bytes')
  return data
}

export function placeLivingWood(pack,site,groundY){
  const {vertices,indices}=pack[site.kind],placed=new Float32Array(vertices)
  const c=Math.cos(site.a),s=Math.sin(site.a),center=path(site.z)+site.d,root=groundY(center,site.z)
  for(let i=0;i<vertices.length;i+=STRIDE){
    const [x,y,z,nx,ny,nz]=vertices.subarray(i,i+6)
    const xx=center+(x*c-z*s)*site.s,zz=site.z+(x*s+z*c)*site.s
    // Fix the stems on the mesh below them; leave the tall leaf crowns
    // upright rather than slanting every leaflet along the bank.
    const w=1.-.85*Math.min(1,Math.max(0,y)*.48)
    const yy=root+(groundY(xx,zz)-root)*w+y*site.s-.032
    placed.set([xx,yy,zz,nx*c-nz*s,ny,nx*s+nz*c],i)
  }
  return {vertices:placed,indices}
}
export async function loadLivingWood(){
  try{
    const r=await fetch(new URL('./flora/living-wood.ykg?v=20261218.4',import.meta.url))
    return r.ok?decodeLivingWood(await r.arrayBuffer()):null
  }catch{return null}
}
