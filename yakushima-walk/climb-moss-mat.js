// Moss clings to steep soil and wet granite as shallow, rounded islands
// of vegetation, rather than loose cubes lying on the incline.
import {limit} from './trail.js?v=7'
const {sin,cos,abs,hypot,max,min,PI}=Math
export const climbMossMatSite=(z,d,r)=>z>506&&z<535&&abs(d)>limit(z)+.83&&abs(d)<4.6&&r>.065&&r<.31
const unit=a=>{const l=hypot(...a)||1;return a.map(v=>v/l)}
export function packClimbMossMat(m,p,rx,ry,rz,shade,phase,ground){
 const S=10,levels=[1,.77,.48,.10],rows=[]
 const [x,,z]=p
 for(const [j,r] of levels.entries()){
  const row=[]
  for(let k=0;k<S;k++){
    const a=k*PI*2/S+phase,ellipse=1+.13*sin(3*a+phase)+.075*cos(5*a-phase)
    const xx=x+rx*r*ellipse*cos(a),zz=z+rz*r*ellipse*sin(a),g=ground(xx,zz)
    const loft=ry*.57*(1-r*r)**.82*(.88+.12*sin(a*3+j*.63))
    const y=g+loft-.025*r**4
    row.push([xx,y,zz])
  }
  rows.push(row)
 }
 const ids=[]
 for(let j=0;j<rows.length;j++){
  const r=levels[j],row=rows[j],last=rows[max(0,j-1)],next=rows[min(rows.length-1,j+1)],out=[]
  for(let k=0;k<S;k++){
   const a=row[(k+1)%S],b=row[(k+S-1)%S],c=next[k],d=last[k]
   const u=a.map((v,i)=>v-b[i]),v=c.map((x,i)=>x-d[i])
   let n=unit([u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]])
   if(n[1]<0)n=n.map(x=>-x)
   out.push(m.point(row[k],n,18,shade*(.84+.16*(1-r)+.09*sin(k*1.3+phase)),k/S,1-r))
  }
  ids.push(out)
 }
 for(let j=1;j<rows.length;j++)for(let k=0;k<S;k++){
  const n=(k+1)%S;m.cell(ids[j-1][k],ids[j][k],ids[j][n],ids[j-1][n])
 }
 const g=ground(x,z),crown=g+ry*.565,top=m.point([x,crown,z],unit([ground(x-.025,z)-ground(x+.025,z),.05,ground(x,z-.025)-ground(x,z+.025)]),18,shade,.5,1)
 for(let k=0;k<S;k++)m.tri(ids.at(-1)[k],top,ids.at(-1)[(k+1)%S])
 return crown
}
