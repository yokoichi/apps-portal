// Original Blender pendant bryophyte. Each patch is grown from a sampled
// underside triangle of an existing bough; no new floating support.
import {pendantMossData} from './pendant-moss-data.js?v=20261224.1'
const S=10,{abs,hypot,sin,cos}=Math
const sub=(a,b)=>a.map((v,i)=>v-b[i])
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0)
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x]
const unit=a=>{const r=hypot(...a)||1;return a.map(v=>v/r)}
let templates
export function decodePendantMoss(){
 if(templates)return templates
 templates=pendantMossData.map(s=>{
   const src=Uint8Array.from(atob(s),c=>c.charCodeAt(0)),h=new DataView(src.buffer)
   const n=h.getUint16(0,true),k=h.getUint16(2,true)
   if(!n||n>5600||k<3||k%3||k>15000||src.length!==4+n*13+k*2)throw Error('Pendant mesh bounds')
   const v=new Float32Array(n*S),idx=new Uint32Array(k)
   for(let j=0;j<n;j++){
      const x=4+j*13,at=j*S,p=[0,1,2].map(i=>h.getInt16(x+i*2,true)/50000)
      const N=unit([h.getInt8(x+6),h.getInt8(x+7),h.getInt8(x+8)])
      const kind=h.getUint8(x+9)
      if(![51,58].includes(kind)||abs(p[0])>.24||abs(p[2])>.24||p[1]<-.58||p[1]>.045||hypot(...N)<.9)throw Error('Pendant vertex')
      v.set([...p,...N,kind,h.getUint8(x+10)/255,h.getUint8(x+11)/255,h.getUint8(x+12)/255],at)
   }
   for(let j=0;j<k;j++){const a=h.getUint16(4+n*13+j*2,true);if(a>=n)throw Error('Pendant index');idx[j]=a}
   return {vertices:v,indices:idx}
 })
 return templates
}
export function pendantSites(m,base,span,{path,floor,limit,groundY,random}){
 if(base+span<=273||base>=412)return []
 const wood=new Set([2,14,31,38,42,44,47,79])
 const R=random(812241+base*3311),v=m.v,f=m.f,candidates=[]
 for(let i=0;i<m.m;i+=3){
   const ids=[f[i]*S,f[i+1]*S,f[i+2]*S],kind=v[ids[0]+6]
   if(!wood.has(kind))continue
   const a=v.subarray(ids[0],ids[0]+3),b=v.subarray(ids[1],ids[1]+3),c=v.subarray(ids[2],ids[2]+3)
   const face=cross(sub(b,a),sub(c,a)),area=hypot(...face)*.5
   if(area<.018||area>2.2)continue
   const N=unit(face),avg=unit([0,1,2].map(k=>ids.reduce((s,i)=>s+v[i+3+k],0)))
   if(dot(N,avg)<0)for(let k=0;k<3;k++)N[k]*=-1
   if(N[1]>-.69)continue
   // Select near downward-facing branch surfaces in the humid upper woods.
   const u=.21+R()*.27,w=.17+R()*.26
   const p=[0,1,2].map(k=>a[k]*(1-u-w)+b[k]*u+c[k]*w)
   const [x,y,z]=p,d=x-path(z),h=y-floor(z)
   if(z<273||z>412||z<base||z>=base+span||abs(d)<.22||abs(d)>5.2||h<3.08||h>5.7||y-groundY(x,z)<1.55)continue
   if(R()>.81+.14*cos(z*1.24+x*.78))continue
   const scale=.74+.37*R()
   candidates.push({p,N,scale,angle:R()*Math.PI*2,variant:0,kind,ids:ids.map(x=>x/S),triangle:[...a,...b,...c],
     score:.38*abs(d-1.8*Math.sign(d))+.23*abs(h-3.35)+.09*R()})
 }
 candidates.sort((a,b)=>a.score-b.score)
 const picked=[]
 for(const q of candidates){
   if(picked.length>=15)break
   if(picked.some(p=>hypot(...sub(p.p,q.p))<.31))continue
   picked.push(q)
 }
 return picked
}
export function placePendantMoss(template,site,{path,floor,limit,groundY}){
 const {p,N,scale,angle}=site,ca=cos(angle),sa=sin(angle)
 // Gravity remains vertical; a slight root displacement into its actual
 // supporting surface prevents a dangling isolated line.
 const anchor=p.map((v,i)=>v+.008*N[i])
 const v=new Float32Array(template.vertices)
 let roots=0,attached=0
 const tri=site.triangle
 function hostDistance(P){
   if(!tri)return 0
   const a=tri.slice(0,3),b=tri.slice(3,6),c=tri.slice(6,9)
   const e=sub(b,a),f=sub(c,a),q=sub(P,a)
   const ee=dot(e,e),ef=dot(e,f),ff=dot(f,f),eq=dot(e,q),fq=dot(f,q)
   const d=ee*ff-ef*ef
   if(d<1e-8)return Infinity
   const u=(ff*eq-ef*fq)/d,w=(ee*fq-ef*eq)/d
   if(u>=0&&w>=0&&u+w<=1)return abs(dot(q,N))
   const E=(a,b)=>{
     const d=sub(b,a),t=Math.max(0,Math.min(1,dot(sub(P,a),d)/Math.max(1e-9,dot(d,d))))
     return hypot(...sub(P,a.map((v,i)=>v+t*d[i])))
   }
   return Math.min(E(a,b),E(b,c),E(c,a))
 }
 for(let i=0;i<v.length;i+=S){
   const [u,y,w,nx,ny,nz,kind]=v.subarray(i,i+7)
   const x=anchor[0]+scale*(ca*u-sa*w),z=anchor[2]+scale*(sa*u+ca*w)
   const yy=anchor[1]+scale*y*(y<0?1.65:1.)
   const inside=dot(sub([x,yy,z],p),N)
   // A plant begins at the host; further downward all actual little
   // leaves must stay on the free side, and out of the walking capsule.
   if(kind===58&&inside<-.036||yy<groundY(x,z)+.85||abs(x-path(z))<limit(z)+.30&&yy<floor(z)+2.48)return null
   if(kind===51&&y>.017){
     roots++
     if(hostDistance([x,yy,z])<.038)attached++
   }
   const normal=unit([ca*nx-sa*nz,ny/(y<0?1.65:1.),sa*nx+ca*nz])
   v.set([x,yy,z,...normal],i)
   if(kind===58)v[i+6]=88
   v[i+7]*=1.13
 }
 if(roots<8||attached!==roots)return null
 return {vertices:v,indices:template.indices}
}
export function packPendantMoss(m,base,span,env){
 const sites=pendantSites(m,base,span,env)
 if(!sites.length)return 0
 const mesh=decodePendantMoss()
 let count=0
 for(const s of sites){
   const p=placePendantMoss(mesh[s.variant%mesh.length],s,env)
   if(p){m.append(p);count++}
 }
 return count
}


// Optional landmark mesh layer. It is loaded only with the original
// sculpted cedar boughs, not with the opening renderer or terrain worker.
export function attachPendantBough(placed,site,env){
 const m={v:placed.vertices,f:placed.indices,m:placed.indices.length},span=48,base=Math.floor((site.z-9)/48)*48
 const sites=pendantSites(m,base,span,env).concat(pendantSites(m,base+span,span,env))
 const data=decodePendantMoss()[0],parts=[],chosen=[]
 const visible=q=>{
   return [-2.1,-1.1,.2,1.4,2.8].some(a=>{
     const z=q.p[2]+a,eye=[env.path(z),env.floor(z)+1.56,z],ray=sub(q.p,eye),len=hypot(...ray)
     if(len<.6||len>7.1||dot(q.N,ray.map(v=>-v/len))<.29)return false
     // Ray-intersect actual original wood triangles, not foliage cards.
     const dir=ray.map(v=>v/len),v=placed.vertices,f=placed.indices
     for(let i=0;i<f.length;i+=3){
       const ix=[f[i]*S,f[i+1]*S,f[i+2]*S];if(v[ix[0]+6]!==44)continue
       const A=v.subarray(ix[0],ix[0]+3),B=v.subarray(ix[1],ix[1]+3),C=v.subarray(ix[2],ix[2]+3)
       const e=sub(B,A),g=sub(C,A),p=cross(dir,g),det=dot(e,p)
       if(abs(det)<1e-8)continue
       const t=sub(eye,A),u=dot(t,p)/det;if(u<0||u>1)continue
       const w=cross(t,e),vv=dot(dir,w)/det;if(vv<0||u+vv>1)continue
       const d=dot(g,w)/det;if(d>.04&&d<len-.055)return false
     }
     return true
   })
 }
 for(const q of sites.sort((a,b)=>a.score-b.score)){
    if(chosen.length>=11||chosen.some(p=>hypot(...sub(p.p,q.p))<.31)||!visible(q))continue
    const plant=placePendantMoss(data,q,env)
    if(plant){chosen.push(q);parts.push(plant)}
 }
 const v=new Float32Array(placed.vertices.length+parts.reduce((n,p)=>n+p.vertices.length,0))
 const f=new Uint32Array(placed.indices.length+parts.reduce((n,p)=>n+p.indices.length,0))
 let vo=placed.vertices.length,fo=placed.indices.length
 v.set(placed.vertices);f.set(placed.indices)
 for(const p of parts){
   v.set(p.vertices,vo)
   for(let j=0;j<p.indices.length;j++)f[fo+j]=p.indices[j]+vo/S
   vo+=p.vertices.length;fo+=p.indices.length
 }
 return {vertices:v,indices:f,pendants:chosen.map(q=>q.p)}
}
