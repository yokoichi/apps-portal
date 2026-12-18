// Weathered ribs on the bank opposite the first footway. They overlap
// and taper into the same terrain the walker sees; none touches water
// collision, the footway, or the route. No external textures.
import {cliffSprig} from './cliff-sprigs.js?v=20261218.3'
const TAU=Math.PI*2
const {sin,cos,abs,max,min,hypot,atan2}=Math
export const bluffs=Object.freeze([
 [-2.8,-10.91,1.27,2.39,.96,.14],
 [1.7,-10.12,1.02,2.54,1.21,-.16],
 [4.55,-11.22,1.27,2.86,.97,.32],
 [7.51,-10.28,1.02,2.42,1.05,-.17],
 [8.78,-12.22,1.44,2.8,1.17,.19],
 [12.1,-9.78,1.03,2.61,1.07,.12],
 [14.99,-11.12,1.41,2.74,1.03,-.19],
 [17.73,-10.21,1.19,2.66,.83,.18],
 [21.16,-11.60,1.20,2.22,.61,-.18]
].map(Object.freeze))
const rings=[[1.0,-.49],[1.0,-.26],[.97,-.018],[.92,.25],[.88,.38],[.68,.39],[.34,.43],[.018,.45]]
const V=17
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
const unit=(x,y,z)=>{const k=hypot(x,y,z)||1;return [x/k,y/k,z/k]}
const cross=(a,b)=>unit(a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0])
const mix=(a,b,k)=>a+(b-a)*k
const sample=(a,b,c,x,z)=>{
  const p=x-a[0],q=z-a[2],dx=b[0]-a[0],dz=b[2]-a[2],ex=c[0]-a[0],ez=c[2]-a[2]
  const det=dx*ez-dz*ex
  if(abs(det)<1e-7)return -Infinity
  const u=(p*ez-q*ex)/det,v=(q*dx-p*dz)/det
  return u>=-.002&&v>=-.002&&u+v<=1.002 ? a[1]+(b[1]-a[1])*u+(c[1]-a[1])*v : -Infinity
}
export function bluffRings(site,{path,groundY,wetBank}){
 const [z,d,rx,rz,h,a]=site
 const center=path(z)+d,c=cos(a),s=sin(a),seed=z*.61
 const admissible=(x,z)=>x-path(z)<-8.03&&!wetBank(x-path(z),z,.27)
 const R=[]
 for(let i=0;i<rings.length;i++){
  const [width,level]=rings[i],row=[]
  for(let j=0;j<V;j++){
   const f=j*TAU/V
   const broken=1+.129*sin(3*f+seed)+.073*cos(f*7+seed*.7)+.05*sin(f*11+i*.69)
   const u=Math.sign(cos(f))*abs(cos(f))**.81*rx,w=sin(f)*rz
   let zz=z+width*broken*(u*s+w*c)
   let x=center+width*broken*(u*c-w*s)+.16*sin(i*.64+f)*width
   for(let k=0;k<8&&!admissible(x,zz);k++)x-=.231
   if(!admissible(x,zz))return []
   const g=groundY(x,zz)
   const seam=(.061*sin(f*4.11+seed)+.035*cos(f*6.3+i))*width
   const strata=level*h+seam+.043*cos(3.9*f+i)*h
   const y=g+(i<2?min(strata,-.16):strata)
   row.push([x,y,zz])
  }
  R.push(row)
 }
 return R
}
export function packEntryBluffs(m,base,span,env){
 if(base>=span||base+span<0)return
 const {path,groundY,wetBank,random}=env
 const R=random(827519+base*67),faces=[]
 const dry=(x,z)=>x-path(z)<-8.03&&!wetBank(x-path(z),z,.29)
 for(const site of bluffs){
  if(site[0]<base||site[0]>=base+span)continue
  const rows=bluffRings(site,env),top=rows.length-1
  if(top<1)continue
  const moss=[]
  for(let i=0;i<rows.length;i++)for(let j=0;j<V;j++){
   const p=rows[i][j],nxt=(j+1)%V,before=(j+V-1)%V
   const side=sub(rows[i][nxt],rows[i][before]),out=sub(rows[min(i+1,top)][j],rows[max(0,i-1)][j])
   const N=cross(out,side)
   const color=(.74+.22*i/top)*(.92+.13*sin(site[0]*3.1+j*.66))
   const id=m.point(p,N,36,color,j/V,i/top)
   if(i){
    const next=j===V-1?id-j:id+1
    m.cell(id-V,id,next,next-V)
    if(i>2){const a=rows[i-1][j],b=rows[i-1][nxt],c=rows[i][nxt]
      faces.push([a,b,p],[b,c,p])}
   }
   if(i>=4&&i<=6&&N[1]>.39&&R()>.38){
    const size=.049+.076*R()
    moss.push([p,N,size])
   }
  }
  for(const [p,n,k] of moss)m.tuft(p.map((v,i)=>v+n[i]*.006),n,k,.66+.27*R(),Math.round(55298*R()))
 }
 const height=(x,z)=>{
   let y=groundY(x,z)
   for(const [a,b,c] of faces)y=max(y,sample(a,b,c,x,z))
   return y
 }
 // Seedlings and two roots read as foreground forms against stone,
 // rather than painting more of the same green texture on the slope.
 const plants=[
  [.25,-9.66,1.26],[2.35,-11.72,1.11],[3.96,-9.54,1.07],
  [6.79,-10.03,1.42],[8.12,-11.67,1.35],[10.68,-9.67,1.03],
  [12.99,-10.42,1.12],[15.6,-12.05,1.42],[17.30,-9.06,1.21],
  [20.35,-11.92,.91]
 ]
 for(const [z,d,size] of plants){
    if(z<base||z>=base+span)continue
    const x=path(z)+d
    if(!dry(x,z))continue
    const y=height(x,z)
    const n=unit(height(x-.14,z)-height(x+.14,z),.92,height(x,z-.14)-height(x,z+.14))
    if(n[1]>.30)cliffSprig(m,[x,y,z],n,1,size,R,dry)
 }
 // The spread is derived from actual existing trunk stems in this tile,
 // so these roots never start as isolated suspended brown ribbons.
 if(base===0)for(const [x,z,r] of m.stems){
   const d=x-path(z)
   if(z<1.2||z>12.64||!(d<-10.55&&d>-14.2)||r<.32)continue
   const turn=atan2(.39*sin(z*.87),1),baseY=groundY(x,z)
   for(let i=0;i<2;i++){
    const a=turn+(i-.5)*1.06,w=r*(1.39+.7*i),P=[],K=[]
    for(let j=0;j<15;j++){
      const t=j/14,xx=x+cos(a)*w*t*2.75,zz=z+sin(a)*w*t*2.75+.20*sin(t*3.67)
      if(!dry(xx,zz))break
      const g=height(xx,zz)
      const y=j<3?mix(baseY+r*.44,g-.038,t*7):g-.038+.072*sin(t*Math.PI)
      P.push([xx,y,zz]);K.push(max(.012,r*.40*(1-t)**1.7))
    }
    if(P.length>4){
      P.at(-1)[1]=height(P.at(-1)[0],P.at(-1)[2])-.09
      m.tube(P,K,31,8,.82,0,z*4.732+i)
    }
   }
 }
}
