// Close a visibly open dead branch tube using its actual existing end
// ring. The face is slightly recessed and all vertices stay inside the
// original silhouette. No RNG calls and no new floating supports.
const {abs,hypot,sin,cos}=Math
export function visibleDeadEnd(kind,points,radii,path,groundY,wetBank){
 if(kind!==14&&kind!==31)return false
 const [x,y,z]=points.at(-1),r=radii.at(-1),g=groundY(x,z),d=x-path(z)
 return r>.052&&r<.39&&z>151&&z<425&&abs(d)<5.75&&
   y-g>r*.40&&y-g<2.08&&!wetBank(d,z,.32)&&
   hypot(...points.at(-1).map((v,j)=>v-points.at(-2)[j]))>r*.7
}
export function sealWoodEnd(mesh,base,sides,points,radii,shade,phase){
 const stride=10,end=points.at(-1),back=points.at(-2),r=radii.at(-1)
 const d=end.map((v,j)=>v-back[j]),len=hypot(...d),N=d.map(v=>v/Math.max(.0001,len))
 const first=mesh.n
 for(let k=0;k<3;k++)for(let j=0;j<=sides;j++){
   const A=(base+j%sides)*stride,v=mesh.v
   const q=[v[A],v[A+1],v[A+2]],a=j/sides*Math.PI*2
   const radial=k===0?.34:k===1?.78:1.
   // Old fibres break below the rim, not past it. Vary only the
   // innermost shape, retaining the exact original outer ring.
   const recess=k===2?0:r*(.10+.09*sin(3*a+phase)+.053*cos(5*a-phase))
   const p=q.map((x,i)=>end[i]+radial*(x-end[i])-N[i]*recess)
   mesh.point(p,N,53,shade*(k===2?.80:k===1?.73:.66),j/sides,radial)
 }
 const center=mesh.point(end.map((v,i)=>v-N[i]*r*.14),N,53,shade*.56,.5,0.)
 for(let j=0;j<sides;j++){
   const a=first+j,b=a+1,c=a+sides+1,e=c+1,f=c+sides+1,g=f+1
   mesh.tri(center,a,b);mesh.cell(a,c,e,b);mesh.cell(c,f,g,e)
 }
 return {first,count:3*(sides+1)+1}
}
