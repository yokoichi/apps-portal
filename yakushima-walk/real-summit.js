// A continuous 360° surface, not a skyline texture: the eye can still move
// across the granite. Only the upper trail needs to decode this optional asset.
// Data, transformations & credits: terrain/credits.txt.
import {END,floor,smooth} from './trail.js?v=7'

const cols=768,rows=160,stride=10
const scale=.175,relief=1.09
const summit=floor(END)

// Interpreted glints in the trough of the Anbo catchment: approximate
// compass bearings and ranges in metres picked from this DEM, not a survey.
// Store a signed cross-valley distance so narrow glints lie directly on the
// terrain, rather than a separate ribbon that can float or flicker.
const trough=[
  [164,1017],[168,1017],[170,1017],[172,1051],[174,1051],[176,1085],
  [178,1120],[180,1120],[182,1155],[186,1155],[190,1155],[192,1120],
  [194,1120],[196,1085],[198,1085],[200,1051],[204,1051],[208,1051],
  [210,1085],[212,1191],[214,1263],[216,1413],[218,1527],[220,1610],
  [224,1610],[226,1570],[228,1610],[230,1693],[232,1821],[236,1910]
]
function valleyRange(a){
  const next=trough.findIndex(([az])=>az>a)
  if(next<=0)return 0
  const [u,r]=trough[next-1],[v,s]=trough[next]
  return r+(s-r)*(a-u)/(v-u)
}

export async function loadRealSummit(){
  try{
    const response=await fetch(new URL('./terrain/okudake.ykd?v=1',import.meta.url),{priority:'high'})
    if(response.ok)return decodeRealSummit(await response.arrayBuffer())
  }catch{/* Fetch or format failure: leave the local procedural fallback available. */}
  return null
}

export function decodeRealSummit(buffer){
  const data=new DataView(buffer)
  if(data.byteLength!==8+2*(cols+rows+cols*rows)||
     data.getUint32(0)!==0x59443031||data.getUint16(4,true)!==cols||data.getUint16(6,true)!==rows){
    throw Error('Unrecognized panorama data')
  }
  const vertices=new Float32Array(cols*rows*stride)
  const indices=new Uint32Array(cols*(rows-1)*6)
  const east=new Float64Array(cols),forward=new Float64Array(cols)
  const reach=new Float64Array(cols),across=new Float64Array(cols),fade=new Float64Array(cols)
  let offset=8,previous=-Infinity
  for(let i=0;i<cols;i++,offset+=2){
    const a=data.getInt16(offset,true)*Math.PI/32768
    if(a<=previous)throw Error('Bad azimuth order')
    east[i]=Math.sin(a)
    forward[i]=Math.cos(a)
    // The fade reaches zero several columns *before* missing samples.
    const bearing=225+a*180/Math.PI
    if(bearing>165&&bearing<235){
      const range=valleyRange(bearing)
      const derivative=(valleyRange(bearing+.65)-valleyRange(bearing-.65))*180/(1.30*Math.PI)
      reach[i]=range
      across[i]=range/Math.hypot(range,derivative)
      fade[i]=smooth(171,177,bearing)*(1-smooth(228,232,bearing))
    }
    previous=a
  }
  const bands=offset
  offset+=2*rows
  previous=0
  for(let j=0;j<rows;j++){
    const r=data.getUint16(bands+j*2,true)
    if(r<=previous||r>13000)throw Error('Bad panorama range')
    previous=r
    const d=r*scale
    for(let i=0;i<cols;i++,offset+=2){
      const h=data.getUint16(offset,true)*.25
      if(h>2000)throw Error('Bad terrain sample')
      // Leave the hand-built approach, outcrop and its steep walls intact.
      // The first rows begin below the rock and emerge beyond its foot.
      // Distance to the last strip of trail, rather than an angular mask:
      // looking sideways must not expose a radial wall through the forest.
      const x=d*east[i],z=d*forward[i]
      const clearance=Math.sqrt(x*x+Math.max(0,z,-z-78)**2)
      const blend=smooth(6,28,clearance)
      const base=summit-68
      const y=summit+(h-1050)*scale*relief
      const k=(j*cols+i)*stride
      vertices[k]=x
      vertices[k+1]=base+(y-base)*blend
      vertices[k+2]=END+z
      vertices[k+6]=46
      vertices[k+7]=fade[i]
      vertices[k+8]=h/2000
      vertices[k+9]=reach[i]?(r-reach[i])*across[i]:2000
    }
  }
  // Tangents from the actual resampled surface, including the wrap seam.
  let n=0
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const q=j*cols+i,k=q*stride
    const next=i===cols-1?q-i:q+1
    const a=(i===0?q+cols-1:q-1)*stride,b=next*stride
    const c=j===0?k:k-cols*stride,d=j===rows-1?k:k+cols*stride
    const rx=vertices[d]-vertices[c],ry=vertices[d+1]-vertices[c+1],rz=vertices[d+2]-vertices[c+2]
    const tx=vertices[b]-vertices[a],ty=vertices[b+1]-vertices[a+1],tz=vertices[b+2]-vertices[a+2]
    const x=ry*tz-rz*ty,y=rz*tx-rx*tz,z=rx*ty-ry*tx
    const s=1/Math.sqrt(x*x+y*y+z*z)
    vertices[k+3]=x*s;vertices[k+4]=y*s;vertices[k+5]=z*s
    if(j){
      indices[n++]=q-cols;indices[n++]=q;indices[n++]=next-cols
      indices[n++]=next-cols;indices[n++]=q;indices[n++]=next
    }
  }
  return {vertices,indices}
}
