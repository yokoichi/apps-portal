// Round weathered timber at the trailhead. Stations are the existing
// footway endpoints, not extra geometry over the walking centreline.
const {sin,cos,min}=Math,TAU=2*Math.PI
const HEIGHTS=[1,.49,-.11],ENDGRAIN=80,LOG=14,IRON=22
export function entryRailEnd(z,side,{path,floor,groundY}){
  const x=path(z)+side*(1.83/2-.055),y=floor(z)
  return {postFoot:[x,min(y-.37,groundY(x,z)-.225),z],postTop:[x,y+1.105,z],
    beamCenters:HEIGHTS.map(h=>[x,y+h,z]),outersign:Math.sign(z)}
}
export function entryRailCap(m,p,n,r,sides,shade){
  const top=Math.abs(n[1])>.5
  const mark=(p,u,v)=>m.point(p,n,ENDGRAIN,shade,u,v)
  const center=mark(p,.5,.5),edge=[]
  for(let i=0;i<sides;i++){
    const angle=i*TAU/sides,u=cos(angle),v=sin(angle)
    const pt=top?[p[0]+r*u,p[1],p[2]-r*v*n[1]]:[p[0]+r*u,p[1]+r*v*n[2],p[2]]
    edge.push(mark(pt,.5+.5*u,.5+.5*v))
  }
  for(let i=0;i<sides;i++)m.tri(center,edge[i],edge[(i+1)%sides])
}
export function packEntryEnd(m,z,side,env){
  const {postFoot,postTop,beamCenters,outersign}=entryRailEnd(z,side,env)
  m.tube([postFoot,[postFoot[0],postTop[1]-.024,z],postTop],[.125,.115,.106],
    LOG,12,.79,0,z*.761+side,true)
  entryRailCap(m,postTop,[0,1,0],.104,12,.72)
  for(let i=0;i<beamCenters.length;i++){
    // End cuts sit just proud of the last post, closing the dark
    // hollow circle apparent from the walking direction.
    const [x,y]=beamCenters[i],cent=[x,y,z+outersign*.19],r=i===2?.12:.074
    const end=[x,y,z-outersign*.014]
    m.tube([end,cent],[r,r],3,7,.78,0,z*.761+side)
    entryRailCap(m,cent,[0,0,outersign],r*.995,7,.78)
  }
}
export function packEntryRailCoupling(m,p,side){
  for(const h of HEIGHTS.slice(0,2)){
    const [x,y,z]=p
    // Pin is sunk into the inside of both parts; only its head reads.
    m.box([x-side*.075,y+h-.012,z+.007],.032,.025,.025,IRON,.53)
  }
}

// Finite-difference the same frame at every metre boundary. The
// worker may build one side of this boundary later, but both pieces
// reconstruct exactly the same ring and reflection.
const norm=v=>{const k=Math.hypot(...v)||1;return v.map(x=>x/k)}
const delta=(a,b)=>a.map((v,i)=>v-b[i])
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const BEAM=81
export function entryBeamRing(z,h,side,j,N,{path,floor}){
 const c=at=>[path(at)+side*.86+.008*sin(1.13*at+2.6*side+h),floor(at)+h+.009*sin(.72*at+h*3.9),at]
 const p=c(z),T=norm(delta(c(z+.065),c(z-.065)))
 const U=norm(cross([0,1,0],T)),V=norm(cross(T,U))
 const t=j*TAU/N,ca=cos(t),sa=sin(t)
 const n=U.map((x,i)=>x*ca+V[i]*sa)
 const cut=z-.145*ca-.04*sa+(side<0?0:2)+(h<.8?2:0)
 const scarf=Math.exp(-Math.pow((cut-4*Math.round(cut/4))/.063,2))
 const radius=(h<0?.12:.074)*(1.+.085*sin(t*3.0+.29*z+h)+.055*cos(t*5.0-.39*z)-.076*scarf)
 const at=p.map((x,i)=>x+radius*n[i])
 return [at,n,.79+.12*sin(.51*z+t*.72+h*2.1)+.035*cos(z*2.41+3*t),scarf]
}

export function packEntryBeam(m,z,h,side,terrain){
 const N=9,ring=N+1
 for(let i=0;i<=2;i++){
  const at=z+i*.5
  for(let j=0;j<=N;j++){
   const [p,n,shade]=entryBeamRing(at,h,side,j%N,N,terrain)
   const k=m.point(p,n,BEAM,shade,j/N,at+(side<0?0:2)+(h<.8?2:0))
   if(i&&j)m.cell(k-ring-1,k-ring,k,k-1)
  }
 }
}

export function packEntryPost(m,p,groundY,phase){
 const [x,y,z]=p,top=[x,y+1.07,z],foot=[x,min(y-.29,groundY(x,z)-.22),z]
 const sides=10
 m.tube([foot,[x,y+.11,z],[x,y+.89,z],top],[.092,.077,.073,.071],
  LOG,sides,.79,0,phase,true)
 const at=m.n-sides-1
 // Use the rendered timber ring as the end-grain boundary; even a
 // bark notch or a seam on a protected end cannot leave a dark hole.
 const center=m.point(top,[0,1,0],ENDGRAIN,.83,.50,.50),rim=[]
 for(let j=0;j<sides;j++){
  const a=(at+j)*10,p=Array.from(m.v.subarray(a,a+3))
  rim.push(m.point(p,[0,1,0],ENDGRAIN,.82,.5+(p[0]-x)*5.3,.5+(p[2]-z)*5.3))
 }
 for(let j=0;j<sides;j++)m.tri(center,rim[j],rim[(j+1)%sides])
}
