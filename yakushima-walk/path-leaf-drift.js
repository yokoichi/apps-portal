import {pathNeedleLitter} from './path-needle-litter.js?v=20261224.1'
// Scattered, flattened broad leaves in the damp trail margins. Grouped
// along drainage edges, not sprinkled uniformly over the walking lane.
// Keep the same actual terrain triangles, route geometry and shared material.
import {path,limit} from './trail.js?v=7'
import {DETAIL_SPAN,STRIDE,groundY,wetBank,random} from './world.js?v=20261224.2'
const {sin,cos,PI,abs,hypot}=Math
const allowed=z=>(z>=170&&z<190)||(z>=250&&z<320)||(z>=340&&z<390)
const empty=()=>({vertices:new Float32Array(0),indices:new Uint32Array(0)})
export function pathLeafDrift(tile,lite){
 const start=tile*DETAIL_SPAN,end=start+DETAIL_SPAN
 if(!allowed(start+DETAIL_SPAN*.5))return empty()
 const R=random(274229^(tile*1810032173)),v=[],ix=[]
 const valid=(x,z)=>{
  const d=x-path(z),w=limit(z)
  return allowed(z)&&z>start+.015&&z<end-.015&&abs(d)>w*.50&&abs(d)<1.24&&!wetBank(d,z,.10)
 }
 for(let i=0;i<(lite?8:19);i++){
  const z=start+.45+(i+R()*.83)*9.1/(lite?8:19)
  const side=R()<.50?-1:1,center=path(z)+side*(.69+.27*R())
  const tilt=(R()-.5)*1.94+side*.35
  const abundance=3+Math.floor(R()*5)
  for(let j=0;j<abundance;j++){
   const f=R(),xx=center+side*(.17*f-.07)+(R()-.5)*.095
   const zz=z+(R()-.5)*.44
   const angle=tilt+(R()-.5)*3.1,dx=sin(angle),dz=cos(angle)
   const len=.047+.113*R()**1.1,wide=len*(.18+.19*R())
   const curl=.005+.020*R()**1.9,twist=(R()-.5)*.47
   const shade=.48+.36*R(),type=R()<.64?56:57
   const pts=[]
   for(let row=0;row<5;row++){
    const s=row*.25,taper=.061+.939*sin(PI*s)**1.15
    for(let k=-1;k<=1;k++){
     const a=len*(s-.5),b=wide*taper*(k+twist*sin(s*PI))
     const X=xx+a*dx+b*dz,Z=zz+a*dz-b*dx
     if(!valid(X,Z))continue
     const Y=groundY(X,Z)+.006+curl*(.14+.6*s*s+.17*abs(k))+.007*taper*(k===0?1:0)
     pts.push([X,Y,Z])
    }
   }
   if(pts.length!==15)continue
   const base=v.length/STRIDE
   for(let row=0;row<5;row++)for(let k=0;k<3;k++){
    const p=pts[row*3+k],a=pts[row*3+Math.max(0,k-1)],b=pts[row*3+Math.min(2,k+1)]
    const low=pts[Math.max(0,row-1)*3+k],high=pts[Math.min(4,row+1)*3+k]
    const u=b.map((x,i)=>x-a[i]),w=high.map((x,i)=>x-low[i])
    const n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],h=(hypot(...n)||1)*(n[1]<0?-1:1)
    v.push(...p,...n.map(x=>x/h),type,shade,k*.5,row*.25)
    if(row&&k){const q=base+row*3+k;ix.push(q-4,q-3,q,q-4,q,q-1)}
   }
  }
 }
 return {vertices:new Float32Array(v),indices:new Uint32Array(ix)}
}
function appendDetail(old,leaves){
 if(!leaves.indices.length)return old
 const vertices=new Float32Array(old.vertices.length+leaves.vertices.length)
 vertices.set(old.vertices);vertices.set(leaves.vertices,old.vertices.length)
 const indices=new Uint32Array(old.indices.length+leaves.indices.length)
 indices.set(old.indices)
 const off=old.vertices.length/STRIDE
 for(let j=0;j<leaves.indices.length;j++)indices[old.indices.length+j]=leaves.indices[j]+off
 return {vertices,indices}
}

export function addPathLeafDrift(old,tile,lite){return appendDetail(appendDetail(old,pathLeafDrift(tile,lite)),pathNeedleLitter(tile,lite))}
