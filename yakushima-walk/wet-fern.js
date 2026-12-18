// Two sheltered plantings from an original Blender forest-floor study.
// The nearest detail arrives on approach; the scannable trail is never changed.
import {clamp,path} from './trail.js?v=7'
const stride=10
const allowed=new Set([41,43,51,58])
const placements=[
  [271.58,-1.96,.89,-.47],
  [277.42,2.45,.78,1.09],
]
export const wetFernSites=Object.freeze(placements.map(([z,d,scale,yaw])=>Object.freeze({z,d,scale,yaw})))
export const wetFernNear=z=>wetFernSites.some(site=>Math.abs(z-site.z)<25)
export function decodeWetFern(array){
  const d=new DataView(array)
  if(d.byteLength<60||d.byteLength>248000||d.getUint32(0)!==0x594b4631||d.getUint16(4,true)!==1||d.getUint16(6,true)!==18)
    throw Error('Wet fern header')
  const n=d.getUint32(8,true),count=d.getUint32(12,true)
  if(!n||n>12000||count<3||count%3||count>36900||16+n*18+count*2!==d.byteLength)
    throw Error('Wet fern counts')
  const vertices=new Float32Array(n*stride),indices=new Uint32Array(count)
  let p=16
  for(let a=0;a<vertices.length;a+=stride,p+=18){
    for(let j=0;j<3;j++){
      const x=d.getInt16(p+j*2,true)/1000
      if(Math.abs(x)>1.8)throw Error('Wet fern bounds')
      vertices[a+j]=x
    }
    const x=d.getInt16(p+6,true),y=d.getInt16(p+8,true),z=d.getInt16(p+10,true),length=Math.hypot(x,y,z)
    const kind=d.getUint8(p+12)
    if(length<20000||!allowed.has(kind))throw Error('Wet fern attributes')
    vertices.set([x/length,y/length,z/length,kind,d.getUint8(p+13)/255,
      d.getUint16(p+14,true)/65535,d.getUint16(p+16,true)/65535],a+3)
  }
  for(let j=0;j<count;j++,p+=2){
    const value=d.getUint16(p,true)
    if(value>=n)throw Error('Wet fern index')
    indices[j]=value
  }
  return {vertices,indices}
}
export function placeWetFern(geometry,site,groundY){
  const {vertices:mesh,indices}=geometry
  const vertices=new Float32Array(mesh)
  const centre=path(site.z)+site.d,level=groundY(centre,site.z)
  const s=Math.sin(site.yaw),c=Math.cos(site.yaw),stretch=site.scale
  for(let i=0;i<mesh.length;i+=stride){
    const [x,y,z,nx,ny,nz,kind]=mesh.subarray(i,i+7)
    const a=centre+stretch*(c*x-s*z),b=site.z+stretch*(s*x+c*z)
    // The stone's edge stays in the ground. Frond tips keep their original curve.
    const bedding=kind===41||kind===43?.82:clamp((.34-y)/.48,0,1)
    const land=groundY(a,b)
    vertices.set([a,level+(land-level)*bedding+y*stretch-.032,b,c*nx-s*nz,ny,s*nx+c*nz],i)
  }
  return {vertices,indices}
}
export async function loadWetFern(){
  try{
    const r=await fetch(new URL('./flora/wet-fern.ykd?v=20261219.2',import.meta.url))
    return r.ok?decodeWetFern(await r.arrayBuffer()):null
  }catch{return null}
}
