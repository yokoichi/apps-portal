// Original Blender-decimated forest floor motifs. Geometry is optional and
// never downloaded during boot. Each site drapes the base on rendered terrain.
import {path} from './trail.js?v=7'
const STRIDE=10
const motifs=[
  [24.8,3.27,0, .92,.91],[32.6,3.94,1,.64,1.00],
  [46.2,3.78,2,-.33,.96],[99.5,-3.69,1,-.83,1.02],
  [126.9,-3.47,0,-.13,.90],[141.1,3.22,2,-.42,.86],
  [264.2,-3.25,1,1.90,.98],[280.1,2.75,0,.43,1.15],
  [286.6,-3.21,1,.72,1.12],[295.8,3.18,1,-.47,1.05],
  [326.9,3.80,0,1.59,.98],[463.1,-3.89,2,2.29,.90],
  [501.3,3.89,1,-.44,.88]
]
export const rockSites=Object.freeze(motifs.map(([z,d,kind,a,s])=>Object.freeze({z,d,kind,a,s})))
export const rockNear=z=>z>8&&z<534&&rockSites.some(d=>Math.abs(d.z-z)<27)
export function decodeSculptedRocks(array){
  const v=new DataView(array)
  if(v.byteLength<40||v.byteLength>295000||v.getUint32(0)!==0x594b5231||
    v.getUint16(4,true)!==3||v.getUint16(6,true)!==18)throw Error('Sculpted rock header')
  const parts=[]
  let p=8
  for(let k=0;k<3;k++){
    const n=v.getUint32(p,true),m=v.getUint32(p+4,true);p+=8
    if(!n||n>10000||m<3||m>20600||m%3||p+18*n+2*m>v.byteLength)throw Error('Sculpted rock counts')
    const vertices=new Float32Array(n*STRIDE),indices=new Uint32Array(m)
    for(let i=0;i<n;i++){
      const a=i*STRIDE
      for(let j=0;j<3;j++){
        const x=v.getInt16(p+j*2,true)/1000
        if(Math.abs(x)>3.3)throw Error('Sculpted rock bounds')
        vertices[a+j]=x
      }
      const x=v.getInt16(p+6,true),y=v.getInt16(p+8,true),z=v.getInt16(p+10,true),d=Math.hypot(x,y,z)
      if(d<10000)throw Error('Sculpted rock normals')
      const material=v.getUint8(p+12)
      if(material!==41&&material!==43&&material!==74)throw Error('Sculpted rock materials')
      vertices.set([x/d,y/d,z/d,material,v.getUint8(p+13)/255,v.getUint16(p+14,true)/65535,v.getUint16(p+16,true)/65535],a+3)
      p+=18
    }
    for(let i=0;i<m;i++,p+=2){
      const a=v.getUint16(p,true)
      if(a>=n)throw Error('Sculpted rock indices')
      indices[i]=a
    }
    parts.push({vertices,indices})
  }
  if(p!==v.byteLength)throw Error('Sculpted rock trailing bytes')
  return parts
}

export function placeSculptedRock(geometry,site,groundY){
  const {vertices,indices}=geometry[site.kind],bed=new Float32Array(vertices)
  const c=Math.cos(site.a),s=Math.sin(site.a),rootX=path(site.z)+site.d,rootY=groundY(rootX,site.z)
  for(let i=0;i<vertices.length;i+=STRIDE){
    const [x,y,z,nx,ny,nz]=vertices.subarray(i,i+6)
    const a=rootX+(c*x-s*z)*site.s,b=site.z+(s*x+c*z)*site.s
    // Gentle draping of close roots, with much less bend high in the mesh;
    // the underside of each branch/rock inherits the exact heightfield.
    const w=1.-.28*Math.min(1,Math.max(0,y))
    const h=groundY(a,b)
    bed.set([a,rootY+(h-rootY)*w+y*site.s-(.07),b,c*nx-s*nz,ny,s*nx+c*nz],i)
  }
  return {vertices:bed,indices}
}

export async function loadSculptedRocks(){
  try{
    const r=await fetch(new URL('./flora/grounded-rocks.ykr?v=20261218.3',import.meta.url))
    return r.ok?decodeSculptedRocks(await r.arrayBuffer()):null
  }catch{return null}
}
