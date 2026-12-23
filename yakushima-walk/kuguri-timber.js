// The Forestry Agency photograph shows short rough Yakusugi pieces
// under the living root arch. Recreate their weathered shapes without
// touching the protected-tree mesh, walk grade, origin or sound files.
const {sin,cos,max,min,hypot}=Math
const heightCap=.158
const topKind=29,endKind=80,sideKind=3
export const timberStations=Object.freeze([
 [157.51,-.13,1.35,.223,.14], [158.00,.10,1.46,.206,.17],
 [158.48,-.19,1.68,.253,.10], [158.91,.07,1.61,.182,-.14],
 [159.30,-.10,1.72,.230,-.11], [159.66,.15,1.54,.156,.05],
 [160.01,0,1.64,.212,.12], [160.35,-.12,1.74,.201,.19],
 [160.72,.14,1.66,.181,.07], [161.02,-.13,1.71,.217,-.12],
 [161.39,.039,1.39,.226,-.06], [161.76,-.09,1.61,.171,.05],
 [162.07,.043,1.55,.224,.10], [162.38,-.063,1.42,.187,-.15],
 [162.74,.01,1.34,.201,-.09], [163.12,-.15,1.31,.193,.07],
 [163.62,.01,1.46,.179,.06], [164.02,-.030,1.31,.165,-.08]
].map(Object.freeze))
// Detect only the exposed central face. Between the buried pieces,
// the same walking cadence should sound like nearby wet earth.
export function onKuguriTimber(z,x,path){
 if(z<157.1||z>164.38)return false
 for(const [at,d,w,depth,a] of timberStations){
  const dz=z-at
  if(Math.abs(dz)>.28)continue
  const dx=x-path(at)-d,c=cos(a),s=sin(a)
  const u=dx*c+dz*s,v=-dx*s+dz*c
  if(Math.abs(u)<w*.452&&Math.abs(v)<depth*.436)return true
 }
 return false
}
export const protectsCedarFooting=z=>z>=158.68&&z<=163.15
const subtract=(a,b)=>a.map((x,i)=>x-b[i])
const norm=(a,b)=>{
 const n=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],h=hypot(...n)||1
 return n.map(x=>x/h)
}
export function rootedBoard(m,station,{path,floor,groundY}){
 const [z,d,width,depth,angle]=station,x=path(z)+d,c=cos(angle),s=sin(angle)
 const coarse=.5+.5*sin(z*.791)
 // Broad tread, rounded rain-worn lips, and the same buried bottom.
 const ringValues=[[.81,-.139],[.97,-.101],[.99,-.052],[.85,-.009],[.48,.012],
  [-.49,.014],[-.85,-.006],[-1,-.051],[-.93,-.129]]
 const segments=[-.50,-.422,-.217,.054,.26,.433,.50]
 const rows=[]
 for(const u of segments){
  const row=[]
  const q=(u+.5)
  const edge=.5+.5*sin(u*9.3+z*9.6),swell=.86+.24*edge
  for(let k=0;k<ringValues.length;k++){
   const [r,v]=ringValues[k],cv=depth*.5*r*swell+.014*cos(z*16.0+u*15.7+r*6.8)
   const Rz=z+u*width*s+cv*c,X=x+u*width*c-cv*s
   const soil=groundY(X,Rz)
   const edgeDrop=.082*(1.-Math.pow(sin(q*Math.PI),.37))
   // Keep the original seat but reduce the saw-tooth read of successive
   // cross sections: most of the crown follows the local grade.
   const centreZ=z+u*width*s,centreX=x+u*width*c
   const track=groundY(centreX,centreZ)+(floor(Rz)-floor(centreZ))
   const wornGrade=.68*soil+.32*track
   const atop=min(floor(Rz)+heightCap,min(soil+.095,wornGrade+.058+.014*sin(u*11.8+z*7.3)-edgeDrop))
   const split=.007*sin(u*12.1+z*11.34+k*.58)*(1.-.26*coarse)
   const Y=atop+v+split
   row.push([X,Y,Rz])
  }
  rows.push(row)
 }
 const N=ringValues.length
 const plankShade=.79+.16*sin(z*7.31)
 // Shared smooth normals on the worn upper arcs, not a hard highlight
 // on each individual low-poly strip. End grain remains a separate cap.
 const normalAt=(i,j)=>{
  const u0=rows[max(0,i-1)][j],u1=rows[min(rows.length-1,i+1)][j]
  const r0=rows[i][(j+1)%N],r1=rows[i][(j+N-1)%N]
  return norm(subtract(r1,r0),subtract(u1,u0))
 }
 for(let i=1;i<rows.length;i++)for(let j=0;j<N;j++){
  const k=(j+1)%N,a=rows[i-1],b=rows[i]
  const A=a[k],B=a[j],C=b[j],D=b[k],n=norm(subtract(B,A),subtract(D,A))
  const top=j>=2&&j<=6
  const mark=(q,ii,jj)=>m.point(q,top?normalAt(ii,jj):n,top?topKind:sideKind,
     plankShade*(top?.94+.07*sin(segments[ii]*5.4+z*6.2):.81),segments[ii]+.5,jj/N)
  m.cell(mark(A,i-1,k),mark(B,i-1,j),mark(C,i,j),mark(D,i,k))
 }
 for(const i of [0,rows.length-1]){
  const row=rows[i],i0=i===0?-1:1,rev=i===0?row:[...row].reverse()
  const p=row.reduce((t,q)=>t.map((a,j)=>a+q[j]/N),[0,0,0]),N0=[i0*c,0.,i0*s]
  const uv=(q)=>[.5+((q[2]-p[2])*c-(q[0]-p[0])*s)/depth,
    min(1,max(0,.5+(q[1]-p[1])/.16))]
  const m0=m.point(p,N0,endKind,plankShade*.91,.5,.5)
  for(let k=0;k<N;k++){
   const A=rev[k],B=rev[(k+1)%N]
   m.tri(m0,m.point(A,N0,endKind,plankShade*.87,...uv(A)),
     m.point(B,N0,endKind,plankShade*.87,...uv(B)))
  }
 }
}
export function packKuguriTimbers(m,base,span,env){
 if(base+span<157||base>166)return
 for(const s of timberStations)if(s[0]>=base&&s[0]<base+span)rootedBoard(m,s,env)
 const {path,groundY}=env
 // The row ends fork into fragments in the soil. Reproduce old timber
 // edges rather than giving this short place railings or a new spur.
 for(const [z,d,r,a] of [[157.68,-.74,.36,-.10],[159.70,1.02,.26,.34],
   [161.63,-1.17,.30,-.63],[162.90,.97,.36,.68],[164.32,-.70,.29,.82]]){
  if(z<base||z>=base+span)continue
  const x=path(z)+d,R=(t)=>[x+t*cos(a),0,z+t*sin(a)]
  const P=[-.55,-.2,.17,.56].map(t=>{const q=R(t*r*2.6);q[1]=groundY(q[0],q[2])-.087+.013*sin(t*5.3);return q})
  m.tube(P,[.090,.10,.074,.008],sideKind,7,.76,0,z*.41)
 }
}
