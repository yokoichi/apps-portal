// Tiny original filmy fern templates are placed by sampling the exact
// triangle of a visible mossy host. No arbitrary air/ground coordinates.
import {epiphyteFernData} from './epiphyte-fern-data.js?v=20261224.2'
const S=10,{sin,cos,abs,hypot}=Math
const add=(a,b,k=1)=>a.map((v,i)=>v+b[i]*k),sub=(a,b)=>add(a,b,-1)
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0)
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x]
const unit=a=>{const n=hypot(...a)||1;return a.map(v=>v/n)}
let templates=null
export function decodeEpiphyteFerns(){
 if(templates)return templates
 templates=epiphyteFernData.map(s=>{
  const data=Uint8Array.from(atob(s),c=>c.charCodeAt(0)),h=new DataView(data.buffer),n=h.getUint16(0,true),count=h.getUint16(2,true)
  if(!n||n>1600||count<3||count>4500||count%3||data.length!==4+n*13+count*2)throw Error('Epiphyte template')
  const v=new Float32Array(n*S),f=new Uint32Array(count)
  for(let i=0;i<n;i++){
    const a=4+i*13,k=i*S,xyz=[0,1,2].map(j=>h.getInt16(a+j*2,true)/100000),normal=unit([h.getInt8(a+6),h.getInt8(a+7),h.getInt8(a+8)])
    const kind=h.getUint8(a+9)
    if(hypot(...xyz)>.38||![51,58].includes(kind))throw Error('Epiphyte vertex')
    v.set([...xyz,...normal,kind,h.getUint8(a+10)/255,h.getUint8(a+11)/255,h.getUint8(a+12)/255],k)
  }
  for(let j=0;j<count;j++){const x=h.getUint16(4+n*13+j*2,true);if(x>=n)throw Error('Epiphyte index');f[j]=x}
  return {vertices:v,indices:f}
 })
 return templates
}
const hostKinds=new Set([1,2,14,31,38,41,42,47,79])
export function epiphyteSites(m,base,span,{path,limit,groundY,wetBank,random}){
 if(base+span<=232||base>=373)return []
 const R=random(871883+base*1327),v=m.v,f=m.f,candidates=[]
 for(let i=0;i<m.m;i+=3){
  const ids=[f[i]*S,f[i+1]*S,f[i+2]*S],kind=v[ids[0]+6]
  if(!hostKinds.has(kind))continue
  const a=v.subarray(ids[0],ids[0]+3),b=v.subarray(ids[1],ids[1]+3),c=v.subarray(ids[2],ids[2]+3)
  const face=cross(sub(b,a),sub(c,a)),area=hypot(...face)*.5
  if(area<.009||area>2.4)continue
  const centroid=[0,1,2].map(k=>(a[k]+b[k]+c[k])/3),[x,y,z]=centroid,d=x-path(z),h=y-groundY(x,z)
  if(z<232||z>373||z<base||z>=base+span||abs(d)<1.57||abs(d)>4.1||h<.19||h>1.46||wetBank(d,z,.25))continue
  const average=unit([0,1,2].map(k=>ids.reduce((s,i)=>s+v[i+k+3],0))),N=unit(face)
  if(dot(N,average)<0)for(let k=0;k<3;k++)N[k]*=-1
  if(-Math.sign(d)*N[0]<.27||N[1]<-.17||N[1]>.94)continue
  // Prefer damp lower faces and creases the walking eye can actually see.
  const pattern=.54+.23*sin(z*.81+x*.62)+.23*cos(x*1.39+y*.51)
  if(pattern<.45||R()>.50+.23*pattern)continue
  const u=.20+R()*.34,w=.15+R()*.31
  const p=[0,1,2].map(k=>a[k]*(1-u-w)+b[k]*u+c[k]*w)
  if(p[1]<groundY(p[0],p[2])+.19||abs(p[0]-path(p[2]))<limit(p[2])+.65)continue
  const tilt=(R()-.5)*.55,scale=.80+.37*R()
  candidates.push({p,N,tilt,scale,variant:R()<.52?0:1,kind,ids:ids.map(i=>i/S),
    score:.55*(abs(d)-1.4)+.39*abs(h-.68)-.21*pattern+.25*R()})
 }
 candidates.sort((a,b)=>a.score-b.score)
 const picked=[]
 for(const q of candidates){
  if(picked.length>=5)break
  if(picked.some(s=>hypot(...sub(q.p,s.p))<.80))continue
  picked.push(q)
 }
 return picked
}
export function placeEpiphyte(template,site,{path,limit,groundY}){
 const {p,N,tilt,scale}=site
 let U=unit(add([0,1,0],N,-dot([0,1,0],N)))
 if(hypot(...U)<.65)U=unit(add([0,0,1],N,-dot([0,0,1],N)))
 let T=unit(cross(N,U))
 const c=cos(tilt),s=sin(tilt),T0=T
 T=add(T.map(x=>x*c),U,s);U=add(U.map(x=>x*c),T0,-s)
 const v=new Float32Array(template.vertices),f=template.indices
 for(let i=0;i<v.length;i+=S){
  const [x,y,z,nx,ny,nz,k]=v.subarray(i,i+7)
  const P=add(add(add(p,T,x*scale),N,y*scale),U,z*scale)
  const normal=unit(add(add(T.map(a=>a*nx),N,ny),U,nz))
  const [px,py,pz]=P
  if(py<groundY(px,pz)+.065||abs(px-path(pz))<limit(pz)+.43)return null
  if(k===58&&dot(sub(P,p),N)<-.002)return null
  v.set([...P,...normal],i)
  if(k===58)v[i+6]=87 // millimetre-scale leaves need much smaller motion
 }
 return {vertices:v,indices:f}
}
export function packEpiphyteFerns(m,base,span,env){
 if(base+span<=232||base>=373)return 0
 const sites=epiphyteSites(m,base,span,env),data=decodeEpiphyteFerns()
 let count=0
 for(const site of sites){const q=placeEpiphyte(data[site.variant],site,env);if(q){m.append(q);count++}}
 return count
}
