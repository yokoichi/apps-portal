// A few wind-flattened evergreen branches live in the actual granite
// pockets beside the bridge. Each individual blade is supported by a twig.
const {sin,cos,hypot,abs,PI}=Math
const TAU=PI*2,WOOD=42,LEAF=54
const move=([x,y,z],a,r,h)=>[x+cos(a)*r,y+h,z+sin(a)*r]
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
const unit=(x,y,z)=>{const d=hypot(x,y,z)||1;return[x/d,y/d,z/d]}

function plate(m,base,a,len,w,tilt,lr,tint){
  const sx=cos(a),sz=sin(a),N=unit(-sx*tilt,1,-sz*tilt)
  const edge=[]
  for(const [u,r] of [[0,.009],[.31,.84],[.67,1.],[1.,.012]]){
    const b=move(base,a,u*len,len*(tilt*u+.169*sin(PI*u)-.11*u*u))
    edge.push([-1,0,1].map(s=>{
      const width=r*w*s,height=width*lr-abs(width)*.29
      const x=b[0]-sz*width,z=b[2]+sx*width
      const n=unit(N[0]-sz*s*.18,N[1],N[2]+sx*s*.18)
      return m.point([x,b[1]+height,z],n,LEAF,tint,(s+1)*.5,u)
    }))
  }
  for(let j=1;j<edge.length;j++)for(let k=1;k<3;k++)m.cell(edge[j-1][k-1],edge[j][k-1],edge[j][k],edge[j-1][k])
}

export function cliffSprig(m,host,hostNormal,riverFacing,size,R,allowed){
 const n=hostNormal,root=host.map((v,i)=>v-n[i]*.117)
 const label=riverFacing<0?PI:0,a=label+.61*(R()-.5)
 const top=move(host,a,.30*size,.80*size)
 const bridge=move(host,a-.34,.11*size,.38*size)
 const shade=.70+.21*R()
 const radii=[.052,.034,.016].map(x=>x*size)
 m.tube([root,bridge,top],radii,WOOD,6,shade,0,13.76+R())
 for(let j=0;j<5;j++){
   const b=(j%2?PI:-PI)*.54/(j===4?2:1)
   const p=j%3===0?mix(root,bridge,.84):mix(bridge,top,.17+.14*j)
   const bearing=a+(j===1?1.03:b)+(R()-.5)*.56
   const spread=(.36+.27*R())*size
   const len=(.115+.113*R())*size
   const elbow=move(p,bearing-.24,spread*.52,size*(.08+.14*R()))
   const tip=move(p,bearing,spread,size*(.21+.13*R()))
   if(!allowed(tip[0],tip[2],.47))continue
   m.tube([p,elbow,tip],[.025*size,.014*size,.0032],WOOD,5,shade,0,8.4+j*.47)
   for(let i=0;i<8;i++){
     const s=(i+.83)/9.1
     const v=s<.52?mix(p,elbow,s/.52):mix(elbow,tip,(s-.52)/.48)
     const angle=bearing+(i%2?-.77:.91)*(1.05-radii[0])+.25*(R()-.5)
     const l=len*(.94+.50*R())*(1-.33*s)
     const end=move(v,angle,l,0.)
     if(!allowed(end[0],end[2],.31))continue
     plate(m,v,angle,l,l*(.23+.092*R()),-.44+.71*R(),-.3+.63*R(),shade*(.84+.21*R()))
   }
 }
}
