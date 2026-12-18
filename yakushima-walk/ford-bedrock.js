// Heterogeneous granite benches on the outside of the existing river cut.
// The water and footway never borrow this contact: its lowest ring is
// seated on the exact terrain, so dry rock extends into the bank naturally.
const {cos,sin,min,max,abs,hypot,PI}=Math
const rock=76,fern=5,leaf=6,twig=42
const faces=[
 // d, z, width, half-length, rise, inclination. Downstream west hillside.
 [-6.91,136.56,1.22,1.26,1.06,-.17],[-8.44,137.74,1.65,1.57,1.59,-.23],
 [-10.2,136.05,1.71,1.67,1.34,-.54],[-12.64,137.54,2.01,1.69,2.48,-.25],
 [-11.15,139.52,1.65,1.36,1.37,.33],[-14.37,139.15,1.88,1.91,2.62,-.24],
 [-16.78,139.47,2.21,2.25,1.28,-.44],[-12.11,141.91,1.57,1.63,1.24,.23],
 // The opposite turn gives a quieter, more broken, lower shoreline.
 [5.82,127.23,.77,1.13,.51,-.14],[7.82,127.62,1.18,1.45,.77,.21],
 [4.76,129.39,.75,1.01,.38,.32],[6.77,129.81,1.14,1.22,.70,-.36],
 [5.56,131.85,1.24,1.26,.74,.57],[8.36,131.32,1.86,1.41,.83,.3],
 [10.9,130.31,2.15,1.84,1.25,.7],[12.7,132.14,1.36,1.36,.66,.4],
 [15.35,130,2.01,1.95,.97,.5]
]
const rows=[
 [1.08,-.34,.01],[1.12,-.08,0],[1.049,.17,-.054],[.99,.35,-.034],
 [.925,.52,.074],[.792,.65,.138],[.69,.82,.196],[.444,.90,.265],
 [.22,.95,.282],[.0045,1,.30]
]
const unit=(x,y,z)=>{const l=hypot(x,y,z)||1;return[x/l,y/l,z/l]}
const sub=(a,b)=>a.map((v,i)=>v-b[i])
const close=(D,Z,wet)=>abs(D)>3.82&&Z>124&&Z<145&&!wet(D,Z,.55)
export function dressFordBank(m,base,span,{path,groundY,wetBank,random}){
 if(base+span<127||base>143)return
 const N=18,length=rows.length
 for(const [d,z,rx,rz,ry,turn] of faces){
  if(z<base||z>=base+span)continue
  const R=random(Math.round(z*1057+d*171)), c=cos(turn),s=sin(turn),side=Math.sign(d)
  const phase=R()*PI*2,radius=Array.from({length:N},(_,i)=>1+.09*sin(i*2*PI/N*3+phase)+.13*(R()-.5))
  const grid=[],tubes=[]
  for(let j=0;j<length;j++){
   const [scale,h,shear]=rows[j],row=[]
   for(let i=0;i<N;i++){
    const theta=i/N*PI*2,C=cos(theta),S=sin(theta),k=radius[i]*scale
    const u=Math.sign(C)*abs(C)**.70*rx*k+shear*rx*side
    const v=Math.sign(S)*abs(S)**.79*rz*k
    const Z=z+s*u+c*v,D=d+c*u-s*v
    const x=path(Z)+D,y=groundY(x,Z)
    const flake=.061*ry*sin(theta*4+phase)+sin(theta*2+phase*.6)*ry*scale*.069
    row.push([x,j<=1?min(y-.15,y+h*ry+flake):y+h*ry*.69+flake,Z])
   }
   grid.push(row)
  }
  if(!grid.every(row=>row.every(([x,,z])=>close(x-path(z),z,wetBank))))continue
  const offset=m.n
  for(let j=0;j<length;j++)for(let i=0;i<N;i++){
   const P=grid[j][i],dx=sub(grid[j][(i+1)%N],grid[j][(i+N-1)%N])
   const dy=sub(grid[min(j+1,length-1)][i],grid[max(j-1,0)][i])
   const n=unit(dy[1]*dx[2]-dy[2]*dx[1],dy[2]*dx[0]-dy[0]*dx[2],dy[0]*dx[1]-dy[1]*dx[0])
   const sh=.73+.16*R()+.072*sin(i*1.4+j*.51+phase)
   const at=m.point(P,n,rock,sh,i/N,j/(length-1)),q=offset+j*N+(i+1)%N
   if(j)m.cell(at-N,q-N,q,at)
   if(j>=4&&j<9&&n[1]>.38&&R()<.13)tubes.push([P,n,.11+.12*R(),R()])
  }
  for(const [p,n,scale,k] of tubes){
   const base=[p[0]+.028*n[0],p[1]-.015,p[2]+.028*n[2]]
   m.tuft(base,n,scale,.59+.29*R(),Math.round(k*94711))
   if(k>.67&&n[1]>.54){
    for(let j=0;j<3;j++){
     const a=phase+j*2.4+k,span=scale*(1.41+R()*.94)
     const x=base[0]+span*cos(a),z=base[2]+span*sin(a)
     if(!close(x-path(z),z,wetBank))continue
     m.spray(base,a,span,span*.51,(.45+.30*R())*span,j===1?leaf:fern,.65+.28*R(),span*.25)
    }
   }
  }
 }
}
