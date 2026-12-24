// Shallow slate-like forest strata, each supported by the actual bank.
// Use terrain coordinates only; none of these faces touches the water
// sheets or affects the original current field or walking surface.
import {path,limit} from './trail.js?v=7'
import {Mesh,groundY,wetBank,random} from './world.js?v=20261224.3'
const {sin,cos,hypot,PI}=Math
const TAU=PI*2
const families=[
 [27.6,-8.85,1.07,2.22,.82,1.14], [30.0,-9.72,1.22,2.42,1.05,.16],
 [31.7,-11.25,1.29,2.87,.83,-.21], [34.4,-9.50,1.66,2.91,1.06,.27],
 [37.1,-10.82,1.28,2.49,.92,.69], [39.6,-11.69,1.35,2.12,.81,-.36],
 [41.1,-13.55,2.27,2.96,1.12,.52],[43.9,-11.70,1.65,1.65,.67,-.08],
 [45.5,-14.28,1.34,1.82,1.25,.52]
]
const clean=(x,z)=>z>24.3&&z<49.7&&x-path(z)<-limit(z)-2.6&&!wetBank(x-path(z),z,.53)
const u=(a,b,c)=>{const s=hypot(a,b,c)||1;return [a/s,b/s,c/s]}
const vec=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]

export function hiryuBanks(){
  return sculptBanks(families,clean,88891937)
}
const ravine=[
 [54.66,7.52,1.25,2.02,.85,.53], [58.57,9.85,2.12,2.35,1.19,.65],
 [58.88,-13.12,1.45,1.92,1.21,-.32],[61.24,-13.39,1.48,2.14,1.29,.41],
 [63.77,-13.82,1.11,2.63,1.15,.21],[65.42,-14.75,1.72,2.40,.91,.64],
 [67.1,13.38,1.41,2.40,1.24,-.44],[70.37,16.52,1.87,3.40,1.19,.72],
 [72.9,-15.2,2.03,2.66,1.21,.36],[76.7,-16.38,1.68,2.84,1.37,-.36],
 [80.19,-12.25,1.48,1.48,.89,.68],[82.62,-12.21,1.2,2.42,1.2,.62],
 [84.73,14.1,1.08,1.72,.78,.58],[86.22,15.9,1.53,2.01,1.12,.22],
 [89.14,-8.14,1.76,1.94,.94,.47],[91.3,-9.71,1.83,2.12,1.13,-.58]
]
const bridgeDry=(x,z)=>z>50&&z<95&&Math.abs(x-path(z))>5.4&&!wetBank(x-path(z),z,.66)
export function satsukiBanks(chunk,span){
  const sites=ravine.filter(([z])=>Math.floor(z/span)===chunk)
  return sites.length?sculptBanks(sites,bridgeDry,811301+chunk*991):null
}
function sculptBanks(list,allowed,seed){
  const m=new Mesh(990872,5600),R=random(seed)
  const profiles=[[.93,-.61],[1.04,-.20],[1.11,.045],[.96,.29],[.86,.48],[.66,.48],[.37,.52],[.01,.568]]
  const N=15
  for(const [z,d,rx,rz,h,rotation] of list){
    const x=path(z)+d,P=[],soil=groundY(x,z),c=Math.cos(rotation),s=Math.sin(rotation)
    const freq=R()*3+.51,shift=R()*TAU
    const edges=Array.from({length:N},(_,k)=>1.+.185*cos(k/N*TAU*3.0+shift)+.094*sin(k/N*TAU*5.0-freq)+.068*(R()-.5))
    for(const [width,height] of profiles){
      const row=[]
      for(let i=0;i<N;i++){
        const a=i*TAU/N,xx=Math.sign(cos(a))*Math.abs(cos(a))**.81*rx,zz=sin(a)*rz
        const X=x+(c*xx-s*zz)*width*edges[i],Z=z+(s*xx+c*zz)*width*edges[i]
        const g=groundY(X,Z)
        const skew=.089*sin(a*4.7+shift)+.055*cos(a*8.5+freq)-.077*xx
        const y=g+(soil-g)*.13+height*h+skew*width
        row.push([X,height<0?Math.min(y,g-.24):y,Z])
      }
      P.push(row)
    }
    if(!P.every(row=>row.every(([x,y,z])=>allowed(x,z))))continue
    const tint=.84+.14*R(),tufts=[]
    for(let j=0;j<profiles.length;j++)for(let i=0;i<N;i++){
      const p=P[j][i],a=vec(P[j][(i+1)%N],P[j][(i+N-1)%N])
      const b=vec(P[Math.min(j+1,profiles.length-1)][i],P[Math.max(0,j-1)][i])
      const no=u(b[1]*a[2]-b[2]*a[1],b[2]*a[0]-b[0]*a[2],b[0]*a[1]-b[1]*a[0])
      const k=m.point(p,no,36,tint*(.86+.25*j/6),i/N,j/6)
      if(j){
        const next=i===N-1?k-i:k+1
        m.cell(k-N,next-N,next,k)
      }
      if(j>3&&j<7&&no[1]>.29&&R()>.44&&allowed(p[0]-.115,p[2]-.12)&&allowed(p[0]+.115,p[2]+.12)){
        const size=.048+.063*R()
        // Fine moss grows from the actual surface, not from a height
        // assumed before this shelf was sculpted.
        tufts.push([[p[0]+no[0]*.004,p[1]+no[1]*.007,p[2]+no[2]*.004],no,size,.70+.24*R(),Math.round(R()*43943)])
      }
    }
    for(const cluster of tufts)m.tuft(...cluster)
  }
  return m.pack()
}
export function mergeBanks(a,b){
  if(!b?.indices.length)return a
  const vertices=new Float32Array(a.vertices.length+b.vertices.length),indices=new Uint32Array(a.indices.length+b.indices.length)
  vertices.set(a.vertices);vertices.set(b.vertices,a.vertices.length)
  indices.set(a.indices)
  for(let j=0;j<b.indices.length;j++)indices[a.indices.length+j]=b.indices[j]+a.vertices.length/10
  return {...a,vertices,indices}
}
