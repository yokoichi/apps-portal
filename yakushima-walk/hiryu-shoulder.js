// Round only the exposed banks of the Hiryu granite apron, after the
// water geometry has been submitted. The original perimeter, actual
// contact belt and flume triangles are left byte-identical.
const {min,max,abs,hypot}=Math
const smooth=(a,b,x)=>{const t=min(1,max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
export function dryShoulderWeight(t,u,across,width,bend,exposed){
 return smooth(.08,.22,t)*(1-smooth(.80,.93,t))*
  smooth(.30,1.04,abs(u-bend)-width)*(1-smooth(.79,.98,abs(across)))*
  smooth(.10,.39,exposed)
}
export function relaxHiryuShoulder(m,first,rows,cols,groundY,hiryuBend,hiryuWidth){
 const v=m.v,w=cols+1,count=(rows+1)*w
 const original=new Float32Array(count),moved=new Uint8Array(count)
 for(let j=0;j<count;j++)original[j]=v[(first+j)*10+1]
 let total=0
 for(let k=1;k<rows;k++)for(let j=1;j<cols;j++){
  const q=k*w+j,id=(first+q)*10,t=k/rows,s=2*j/cols-1,x=v[id],z=v[id+2],y=original[q]
  const h=y-groundY(x,z),weight=dryShoulderWeight(t,v[id+8],s,hiryuWidth(t),hiryuBend(t),h)
  if(weight<.002)continue
  const average=(original[q-1]+original[q+1]+original[q-w]+original[q+w])*.25
  const delta=max(-.115,min(.046,(average-y)*.76*weight))
  const next=max(groundY(x,z)+.085,y+delta)
  if(abs(next-y)>.0001){v[id+1]=next;moved[q]=1;total++}
 }
 // Recompute affected surface normals from actual neighboring points,
 // leaving untouched banks and all water normals unchanged.
 for(let k=1;k<rows;k++)for(let j=1;j<cols;j++){
  const q=k*w+j
  if(!moved[q]&&!moved[q-1]&&!moved[q+1]&&!moved[q-w]&&!moved[q+w])continue
  const a=(first+q-w)*10,b=(first+q+w)*10,c=(first+q-1)*10,d=(first+q+1)*10,id=(first+q)*10
  const x=v[b]-v[a],y=v[b+1]-v[a+1],z=v[b+2]-v[a+2]
  const u=v[d]-v[c],r=v[d+1]-v[c+1],s=v[d+2]-v[c+2]
  const nx=y*s-z*r,ny=z*u-x*s,nz=x*r-y*u,l=hypot(nx,ny,nz)||1
  v[id+3]=nx/l;v[id+4]=ny/l;v[id+5]=nz/l
 }
 return total
}
