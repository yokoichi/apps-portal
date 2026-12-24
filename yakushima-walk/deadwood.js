import {appendMicroShelves} from './micro-shelves.js?v=20261224.1'
// Original Blender-decimated forest floor motifs. Geometry is optional and
// never downloaded during boot. Each site drapes the base on rendered terrain.
import {path} from './trail.js?v=7'
const STRIDE=10
const motifs=[
  [104.5,-3.08,2,-.49,.96],
  [183.5,-2.74,0,-.46,.91],
  [276.3,-2.78,2,-.26,.91],
  [284.1, 2.86,0, .15,1.09],
  // Clear shoulder: the previous position threaded the hollow through a boulder.
  [299.20, -3.00,1,.88,1.02],
  // The previous log crossed a root and granite shoulder. The new
  // position was selected against their actual indexed faces.
  [311.35,-3.24,1, 1.35,.94],
  [353.10, 3.52,1,-.70,1.07],
  [431.6,-2.92,0, .73,.95],
  [498.32,-2.91,3,1.28,.97]
]
export const deadwoodSites=Object.freeze(motifs.map(([z,d,kind,a,s])=>Object.freeze({z,d,kind,a,s})))
export const deadwoodNear=z=>deadwoodSites.some(d=>Math.abs(d.z-z)<27)
export function decodeDeadwood(array){
  const v=new DataView(array)
  if(v.byteLength<40||v.byteLength>240000||v.getUint32(0)!==0x594b4431||
    v.getUint16(4,true)!==4||v.getUint16(6,true)!==18)throw Error('Deadwood header')
  const parts=[]
  let p=8
  for(let k=0;k<4;k++){
    const n=v.getUint32(p,true),m=v.getUint32(p+4,true);p+=8
    if(!n||n>10000||m<3||m>15000||m%3||p+18*n+2*m>v.byteLength)throw Error('Deadwood counts')
    const vertices=new Float32Array(n*STRIDE),indices=new Uint32Array(m)
    for(let i=0;i<n;i++){
      const a=i*STRIDE
      for(let j=0;j<3;j++){
        const x=v.getInt16(p+j*2,true)/1000
        if(Math.abs(x)>3.3)throw Error('Deadwood bounds')
        vertices[a+j]=x
      }
      const x=v.getInt16(p+6,true),y=v.getInt16(p+8,true),z=v.getInt16(p+10,true),d=Math.hypot(x,y,z)
      if(d<10000)throw Error('Deadwood normals')
      const material=v.getUint8(p+12)
      if(material!==53&&material!==41&&material!==42&&material!==43&&material!==55&&material!==54&&material!==77)throw Error('Deadwood materials')
      vertices.set([x/d,y/d,z/d,material,v.getUint8(p+13)/255,v.getUint16(p+14,true)/65535,v.getUint16(p+16,true)/65535],a+3)
      p+=18
    }
    for(let i=0;i<m;i++,p+=2){
      const a=v.getUint16(p,true)
      if(a>=n)throw Error('Deadwood indices')
      indices[i]=a
    }
    parts.push({vertices,indices})
  }
  if(p!==v.byteLength)throw Error('Deadwood trailing bytes')
  return parts
}

export function bedDeadwood(geometry,site,groundY){
  const {vertices,indices}=geometry[site.kind],bed=new Float32Array(vertices)
  const c=Math.cos(site.a),s=Math.sin(site.a),rootX=path(site.z)+site.d,rootY=groundY(rootX,site.z)
  for(let i=0;i<vertices.length;i+=STRIDE){
    const [x,y,z,nx,ny,nz]=vertices.subarray(i,i+6)
    const a=rootX+(c*x-s*z)*site.s,b=site.z+(s*x+c*z)*site.s
    // Gentle draping of close roots, with much less bend high in the mesh;
    // the underside of each branch/rock inherits the exact heightfield.
    const w=site.kind===0?.94-.30*Math.min(1,Math.max(0,y)):
      site.kind===3?1-.36*Math.min(1,Math.max(0,y/.86)):1
    const h=groundY(a,b)
    bed.set([a,rootY+(h-rootY)*w+y*site.s-(site.kind===1?.132:.06),b,c*nx-s*nz,ny,s*nx+c*nz],i)
  }
  return appendMicroShelves({vertices:bed,indices},site,groundY)
}

export async function loadDeadwood(){
  try{
    const r=await fetch(new URL('./hero/deadwood.ykd?v=20261224.1',import.meta.url))
    return r.ok?decodeDeadwood(await r.arrayBuffer()):null
  }catch{return null}
}
