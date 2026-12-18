// The true 360° DEM comes as row-major quads. Keep every original
// triangle (including the seam); sort only a GPU draw index copy.
import {END} from './trail.js?v=7'
const columns=768,rows=160,stride=10,sectorWidth=48,nearEnd=20
export function partitionRelief({vertices,indices}){
 if(indices.length!==columns*(rows-1)*6||vertices.length!==columns*rows*stride)return {vertices,indices}
 const ordered=new Uint32Array(indices.length),sections=[]
 let terminal=0
 function direction(col){
   const q=(24*columns+col%columns)*stride
   const x=vertices[q],z=vertices[q+2]-END,H=Math.hypot(x,z)
   return [x/H,z/H]
 }
 function radius(row){
   const q=(row*columns)*stride
   return Math.hypot(vertices[q],vertices[q+2]-END)
 }
 for(const [low,high] of [[0,nearEnd],[nearEnd,rows-1]]){
   const r0=radius(low)-.15,r1=radius(high)+.15
   for(let i=0;i<columns;i+=sectorWidth){
     const first=terminal,[x0,z0]=direction(i),[x1,z1]=direction(i+sectorWidth)
     const H=Math.hypot(x0+x1,z0+z1),mx=(x0+x1)/H,mz=(z0+z1)/H,cosArc=mx*x0+mz*z0-.00011
     for(let j=low;j<high;j++){
       const offset=(j*columns+i)*6
       ordered.set(indices.subarray(offset,offset+sectorWidth*6),terminal)
       terminal+=sectorWidth*6
     }
     let y0=Infinity,y1=-Infinity
     for(let row=low;row<=high;row++)for(let col=i;col<=i+sectorWidth;col++){
       const y=vertices[(row*columns+col%columns)*stride+1]
       y0=Math.min(y0,y);y1=Math.max(y1,y)
     }
     sections.push({first,count:terminal-first,r0,r1,y0,y1,x0,z0,x1,z1,mx,mz,cosArc})
   }
 }
 return {vertices,indices:ordered,sections}
}
// Support of a bounded annular wedge in one direction. Its height range
// is conservative, but in the horizontal plane the extreme lies on an
// angular edge or along the plane's own direction inside the wedge.
export function reliefSupport(s,x,y,z){
 const h=Math.sqrt(x*x+z*z)
 const edge=Math.max(x*s.x0+z*s.z0,x*s.x1+z*s.z1)
 const forward=x*s.mx+z*s.mz>=h*s.cosArc?h:edge
 return (forward>=0?s.r1:s.r0)*forward+y*(y>=0?s.y1:s.y0)
}
export function visibleRelief(section,eye,F,R,U,lx,ly){
 const ez=eye[2]-END
 const inside=(x,y,z)=>reliefSupport(section,x,y,z)-x*eye[0]-y*eye[1]-z*ez>=-.43
 if(!inside(F[0],F[1],F[2]))return false
 for(const q of [-1,1]){
   const a=q*lx,b=q*ly
   if(!inside(F[0]+R[0]*a,F[1]+R[1]*a,F[2]+R[2]*a))return false
   if(!inside(F[0]+U[0]*b,F[1]+U[1]*b,F[2]+U[2]*b))return false
 }
 return true
}
