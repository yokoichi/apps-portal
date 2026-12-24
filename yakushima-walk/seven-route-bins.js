// A window from the shelter through the dense moss glade. The same route
// triangles are submitted in bounded draw packets, not simplified.
// Shadows and transparent river meshes keep the existing full ranges.
import {path} from './trail.js?v=7'
import {packLayers} from './world.js?v=20261224.2'
export const sevenTile=(i,span)=>i*span>=216&&(i+1)*span<=288
export const mossTile=(i,span)=>i*span>=288&&(i+1)*span<=336
// Reuse the same conservative bins beyond the moss forest through the
// steep approach, where the longer native mobile walk exceeded 30fps.
export const lateRouteTile=(i,span)=>i*span>=336&&(i+1)*span<=552
// Avoid any extra work on the entrance tile; use the same opaque bins
// for the side-facing river, bridge and early woods from the next tile.
export const earlyRouteTile=(i,span)=>i*span>=24&&(i+1)*span<=216
const columns=5,rows=3,slots=columns*rows
const centerBin=x=>x< -12?0:x< -5?1:x<5?2:x<12?3:4

export function partitionSevenRoute(tile,i,span,stride){
 if(!sevenTile(i,span)&&!mossTile(i,span)&&!lateRouteTile(i,span)&&!earlyRouteTile(i,span))return tile
 const {vertices,indices}=tile,{ordered,opaque}=packLayers(vertices,indices)
 const firstZ=i*span, center=path(firstZ+.5*span),tag=new Uint8Array(opaque/3)
 const counts=new Uint32Array(slots)
 for(let k=0;k<opaque;k+=3){
  const a=ordered[k]*stride,b=ordered[k+1]*stride,c=ordered[k+2]*stride
  const x=(vertices[a]+vertices[b]+vertices[c])/3-center,z=(vertices[a+2]+vertices[b+2]+vertices[c+2])/3
  const row=Math.max(0,Math.min(rows-1,Math.floor((z-firstZ)*rows/span)))
  const spot=columns*row+centerBin(x)
  counts[spot]+=3;tag[k/3]=spot
 }
 const write=new Uint32Array(slots),starts=new Uint32Array(slots),lo=new Float32Array(slots*3).fill(Infinity),hi=new Float32Array(slots*3).fill(-Infinity)
 for(let k=1;k<slots;k++)write[k]=starts[k]=starts[k-1]+counts[k-1]
 const result=new Uint32Array(indices.length)
 for(let k=0;k<opaque;k+=3){
  const spot=tag[k/3],first=write[spot],q=spot*3
  for(let j=0;j<3;j++){
   const id=ordered[k+j],a=id*stride
   result[first+j]=id
   for(let s=0;s<3;s++){
    const v=vertices[a+s],b=q+s
    if(v<lo[b])lo[b]=v
    if(v>hi[b])hi[b]=v
   }
  }
  write[spot]+=3
 }
 result.set(ordered.subarray(opaque),opaque)
 const opaqueCuts=[]
 for(let k=0;k<slots;k++)if(counts[k]){
  const at=3*k,l=Array.from(lo.subarray(at,at+3)),h=hi.subarray(at,at+3)
  // Wind displacement is only a few centimetres on these meshes;
  // this also has ample margin for raster and interpolation edges.
  const bounds=l.map((v,j)=>(v+h[j])*.5).concat(l.map((v,j)=>(h[j]-v)*.5+.66))
  opaqueCuts.push({bounds,first:starts[k],count:counts[k]})
 }
 return {...tile,indices:result,cutOpaque:opaque,opaqueCuts}
}
