import {path} from './trail.js?v=7'
import {decodeMidstory} from './midstory.js?v=20261219.1'
// Bushier evergreen shapes seen *between* the existing tall, straight
// sugi. Pick pockets from the walking camera rather than fill the world.
const placements=[
 [41.8,-15.83,1,.57,1.20],[46.9,-15.74,0,-.92,1.31],
 [58.9,-13.60,0,-.26,1.42],[61.71,10.29,2,1.43,1.22],
 [64.75,13.94,1,-.51,1.33],[66.45,-11.65,2,.59,1.17],
 [70.80,14.83,2,.39,1.42],[73.48,-10.91,1,.91,1.25],
 [78.4,15.58,0,-3.01,1.26],[83.59,-8.66,2,-.69,1.28],
 [95.4,16.25,1,-2.44,1.29],[111.3,-8.60,2,.91,1.21],
 [146.07,-7.53,1,-1.56,1.12],[184.01,6.95,1,1.68,1.23],
 [244.06,7.02,2,-.73,1.15],[267.90,8.12,1,.61,1.31],
 [274.70,-7.52,0,1.52,1.31],[279.27,6.56,2,-.92,1.22],
 [286.7,-7.21,2,.73,1.16],[295.38,6.76,0,-.84,1.14],
 [303.39,-6.83,1,-1.39,1.21],[312.67,7.53,2,1.18,1.25],
 [325.2,-7.64,2,-.78,1.20],[340.6,6.92,0,-2.04,1.09],
 [397.1,7.11,1,-.28,1.14],[459.3,-9.4,2,1.23,1.20]
]
export const canopyBankSites=Object.freeze(placements.map(([z,d,kind,a,s])=>Object.freeze({z,d,kind,a,s})))
export const canopyBankNear=z=>canopyBankSites.some(site=>Math.abs(z-site.z)<22)
export function placeCanopyBank(pack,site,groundY){
 const {vertices,indices}=pack[site.kind],out=new Float32Array(vertices)
 const {a,s,d,z}=site,x=path(z)+d,y=groundY(x,z)
 const c=Math.cos(a),u=Math.sin(a)
 for(let p=0;p<out.length;p+=10){
   const [vx,vy,vz,nx,ny,nz]=vertices.subarray(p,p+6)
   const xx=x+(vx*c-vz*u)*s,zz=z+(vx*u+vz*c)*s,local=groundY(xx,zz)
   const root=1.-.95*Math.min(1,Math.max(0,vy)*.54)
   const yy=y+(local-y)*root+vy*s-.15
   out.set([xx,yy,zz,nx*c-nz*u,ny,nx*u+nz*c],p)
 }
 return {vertices:out,indices}
}
export async function loadCanopyBank(){
 try{
   const r=await fetch(new URL('./flora/bank-canopy.ykm?v=20261218.3',import.meta.url))
   return r.ok?decodeMidstory(await r.arrayBuffer()):null
 }catch{return null}
}
