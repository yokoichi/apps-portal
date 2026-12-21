// Small folded leaves on real soil, concentrated at drainage edges and
// roots. This is not an overlay or an obstacle on the trail surface.
import {path,limit,band} from './trail.js?v=7'
import {DETAIL_SPAN,STRIDE,groundY,wetBank,random} from './world.js?v=20261221.2'
export const DUFF_SPAN=DETAIL_SPAN
const {abs,cos,sin,hypot,PI}=Math
const leave=()=>({vertices:new Float32Array(),indices:new Uint32Array()})
const valid=(x,z,c)=>{
  const d=x-path(z)
  return abs(d)>limit(z)+.22&&abs(d)<4.62&&!wetBank(d,z,.10)&&
    !(z>211&&z<232&&d>0)&&!(z>401&&z<424&&abs(d)<2.7)&&
    abs(z-c)<DUFF_SPAN*.5+.14
}
function unit(a,b,c){
  const h=hypot(a,b,c)||1
  return [a/h,b/h,c/h]
}
export function duffTile(tile,lite){
  const center=DUFF_SPAN*(tile+.5)
  if(center<95||center>532)return leave()
  const R=random(173155^(tile*1779033703)),scene=band(243,269,326,399,center),vertices=[],indices=[]
  clusters: for(let cluster=0;cluster<(lite?23:36);cluster++){
    const side=R()<.50?-1:1,rank=.20+R()**1.65*2.82
    const z=center+(R()-.5)*8.7,shoulder=side*(limit(z)+.80+rank)
    const x=(path(z)+shoulder),yaw=R()*6.2831853
    const wide=R()>.68,loose=.37+.56*R(),fallen=3+Math.floor(R()*(lite?6:10))
    // One rake of leaves follows a root, another fans across the quiet
    // bank. Avoid continuous rings and never duplicate a whole patch.
    for(let j=0;j<fallen;j++){
      if(indices.length+48>(lite?2200:4200)*3)break clusters;
      const t=(j+.5)/fallen,phi=R()*6.2831853,spread=Math.sqrt(R())*loose
      const xx=x+cos(phi)*spread+cos(yaw)*(t-.5)*.80
      const zz=z+sin(phi)*spread+sin(yaw)*(t-.5)*.81
      const axis=yaw+(R()-.5)*4.2,sn=sin(axis),cs=cos(axis)
      const len=(.068+.18*R()**1.45)*(wide?1.28:1.)
      const breadth=len*(.16+.21*R()),curve=(.006+R()*.058)*(1.12-.47*scene)
      const leafType=R()>.66?57:56,lit=.55+R()*.44
      if(!valid(xx,zz,center))continue
      const base=groundY(xx,zz)
      const pts=[]
      for(let i=0;i<5;i++){
        const s=i/4,taper=.084+.916*sin(PI*s)**1.12
        for(const k of [-1,0,1]){
          const offset=breadth*k*taper
          const X=xx+(s-.5)*len*cs-offset*sn,Z=zz+(s-.5)*len*sn+offset*cs
          if(!valid(X,Z,center)){pts.length=0;break}
          const bed=groundY(X,Z)
          if(abs(bed-base)>len*.54){pts.length=0;break}
          const Y=bed+.007+curve*(.21+.79*s*s)*(.96+.21*abs(k))+
            .007*taper*(k===0?1:0)
          pts.push([X,Y,Z])
        }
        if(pts.length!==3*(i+1))break
      }
      if(pts.length!==15)continue
      const start=vertices.length/STRIDE
      for(let row=0;row<5;row++)for(let k=0;k<3;k++){
        const p=pts[row*3+k],last=pts[Math.max(0,row-1)*3+k],next=pts[Math.min(4,row+1)*3+k]
        const a=pts[row*3+Math.max(0,k-1)],b=pts[row*3+Math.min(2,k+1)]
        const dx=b.map((v,i)=>v-a[i]),dy=next.map((v,i)=>v-last[i])
        const normal=unit(dx[1]*dy[2]-dx[2]*dy[1],dx[2]*dy[0]-dx[0]*dy[2],dx[0]*dy[1]-dx[1]*dy[0])
        vertices.push(...p,...normal,leafType,lit,k*.5,row/4)
        if(row&&k){
          const q=start+row*3+k
          indices.push(q-4,q-3,q,q-4,q,q-1)
        }
      }
    }
  }
  return {vertices:new Float32Array(vertices),indices:new Uint32Array(indices)}
}
export function addDuff(old,tile,lite) {
  const fresh=duffTile(tile,lite)
  if(!fresh.indices.length)return old
  const vertices=new Float32Array(old.vertices.length+fresh.vertices.length)
  vertices.set(old.vertices);vertices.set(fresh.vertices,old.vertices.length)
  const indices=new Uint32Array(old.indices.length+fresh.indices.length)
  indices.set(old.indices)
  const n=old.vertices.length/STRIDE,m=old.indices.length
  for(let i=0;i<fresh.indices.length;i++)indices[m+i]=n+fresh.indices[i]
  return {vertices,indices}
}
