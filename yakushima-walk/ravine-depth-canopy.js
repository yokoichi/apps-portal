// Small, attached distant foliage fans soften the thin ravine skyline.
// This pass uses the existing primary cedar trunk, not new off-screen
// trees, terrain or route. Tall vegetation is preserved in the gorge.
const {abs,cos,sin,hypot,PI}=Math
const mix=(a,b,t)=>a.map((n,i)=>n+(b[i]-n)*t)
const extend=([x,y,z],a,length,lift)=>[x+cos(a)*length,y+lift,z+sin(a)*length]
export function ravineDepthSite(z,d,r){
 const offset=abs(d)
 return z>30&&z<114&&offset>12.8&&offset<27.1&&r>=.18&&
  (offset>=19.4||r<=.22)
}
export function ravineDepthCanopy({p,axis,r,h,light},env){
 const {Mesh,path,floor,limit,groundY,random,wetBank}=env,seed=Math.round(p[0]*3221+p[2]*4271)
 const m=new Mesh(seed,180),R=random(seed),d=p[0]-path(p[2])
 if(!ravineDepthSite(p[2],d,r)||wetBank(d,p[2],1.21))return m.pack()
 const valid=([x,y,z])=>y>groundY(x,z)+.30&&(abs(x-path(z))>limit(z)+1.2||y>floor(z)+4.3)
 const clean=mesh=>{
  for(let j=0;j<mesh.vertices.length;j+=10)
   if(!valid(mesh.vertices.subarray(j,j+3)))return false
  return true
 }
 const heading=d>0?PI:0
 for(let j=0;j<2;j++){
  // The low and middle leaf fans stay attached to a true ring on the
  // existing stem. Keep some unoccluded air behind them in either view.
  const from=mix(axis[2+j],axis[3+j],.51+.37*R())
  const a=heading+(j===0?-1:1)*(.29+.85*R())
  const reach=h*(.18+.07*R())
  const elbow=extend(from,a+.20,reach*.49,reach*(.12+.10*R()))
  const tip=extend(elbow,a-.16,reach*.51,reach*(-.13+.14*R()))
  if(![from,elbow,tip].every(valid))continue
  const part=new Mesh(seed+j*451,100)
  part.tube([from,elbow,tip],[r*.21,r*.115,.012],14,4,light*.93,0,a)
  const needle=R()>.52
  for(let k=0;k<4;k++){
   const root=mix(elbow,tip,.13+k*.22),heading=a+(k%2?-1:1)*(.48+.57*R())
   const len=reach*(.49+.32*R()),rise=len*(-.17+.31*R()),width=len*(.76+.25*R())
   part.spray(root,heading,len,width,rise,needle?25:40,light*(.92+.18*R()),len*.10)
  }
  const mesh=part.pack()
  if(clean(mesh))m.append(mesh)
 }
 return m.pack()
}

// A living cedar normally retains a bushy shoot around its leader. The
// sparse top ends of the previous ravine trees read like bare poles
// against the sky. A few small tiers on the real stem complete its
// silhouette without another tree or a camera-facing billboard.
export const ravineLeaderSite=(z,d,r,layer=0)=>
 z>31&&z<111&&abs(d)>6.0&&abs(d)<27&&r>=.16&&
 Math.sin(z*.731+d*1.683+layer*.43)>-.48

export function ravineCedarLeader({p,lower,tip,r,h,light,layer=0},env){
 const {Mesh,path,floor,limit,groundY,random}=env,d=p[0]-path(p[2])
 const seed=Math.round(p[2]*5631+p[0]*1733+layer*49),R=random(seed),m=new Mesh(seed,220)
 if(!ravineLeaderSite(p[2],d,r,layer))return m.pack()
 const clear=([x,y,z])=>y>groundY(x,z)+.30&&(abs(x-path(z))>limit(z)+.70||y>floor(z)+3.8)
 const phase=6.2831853*R()
 for(let tier=0;tier<2;tier++){
  const stem=mix(lower,tip,tier===0?.32:.72)
  for(let j=0;j<4;j++){
   const a=phase+j*PI*.5+tier*.63+(R()-.5)*.31
   const reach=h*(tier===0?.093:.067)*(.78+.43*R())
   const elbow=extend(stem,a+.18,reach*.44,reach*.07)
   const last=extend(elbow,a-.14,reach*.56,reach*(-.13+.19*R()))
   if(![stem,elbow,last].every(clear))continue
   const part=new Mesh(seed+tier*701+j*41,70)
   part.tube([stem,elbow,last],[r*.12,r*.067,.007],14,4,light*.91,0,a)
   const rise=reach*(.18+.29*R()),len=reach*(.86+.24*R())
   part.spray(elbow,a+.35,len,len*(.81+.16*R()),rise,25,light*(.95+.22*R()),len*.12)
   part.spray(last,a-.43,len*.79,len*.73,rise*.77,40,light*(.87+.23*R()),len*.081)
   const packet=part.pack();let safe=true
   for(let i=0;i<packet.vertices.length;i+=10)if(!clear(packet.vertices.subarray(i,i+3))){safe=false;break}
   if(safe)m.append(packet)
  }
 }
 return m.pack()
}

// Redistribute the already budgeted upper fans into a tapered live
// crown. Their bases stay on the existing trunk's leader, increasing
// projected density from the gorge without adding polygons.
export function ravineCrownPose(lower,tip,index,count,length,width,rise){
 const tier=index/Math.max(1,count-1)
 const t=.04+.78*tier,scale=1.10-.48*tier
 const anchor=mix(lower,tip,t)
 const run=length*scale
 const lift=run*((index%3===0?-.47:index%3===1?.69:.31)+.13*Math.tanh(rise/Math.max(.01,length)))
 return {anchor,length:run,width:width*(1.18-.30*tier),rise:lift}
}
