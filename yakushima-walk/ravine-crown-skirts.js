// Layered hollow boughs interrupt the view of pencil-thin ravine stems.
// The skirt attaches to existing stem rings and keeps gaps between sprays.
// Separate deterministic seed, no regeneration of the forest or river mesh.
const {sin,cos,abs,PI}=Math
const shift=([x,y,z],a,l,r)=>[x+cos(a)*l,y+r,z+sin(a)*l]
const lerp=(p,q,t)=>p.map((x,i)=>x+(q[i]-x)*t)
export const ravineSkirtSite=(z,d,layer)=>z>27&&z<109&&abs(d)>4.3&&abs(d)<20.5&&layer<2
export function ravineCrownSkirts({p,bend,fork,r,h,light,leafy,layer},{path,limit,floor,groundY,random,Mesh}){
 const seed=Math.trunc(3241*p[0]+9073*p[2]+913*layer),R=random(seed),m=new Mesh(seed,380),sh=new Mesh(seed+17,100)
 const d=p[0]-path(p[2])
 if(!ravineSkirtSite(p[2],d,layer))return {mesh:m.pack(),shadow:sh.pack()}
 const T=d>0?PI:0
 const clear=([x,y,z])=>y>groundY(x,z)+.22&&(abs(x-path(z))>limit(z)+.87||y>floor(z)+2.95)
 const clean=packet=>{
  for(let i=0;i<packet.vertices.length;i+=10)if(!clear(packet.vertices.subarray(i,i+3)))return false
  return true
 }
 for(let j=0;j<2;j++){
  // First bough below the established crown, second in a separate band.
  // Leave the silhouette gaps between them instead of multiplying planes
  // around one common pivot.
  const t=.13+.64*R()
  const from=j===0?lerp(bend,fork,t*.57):lerp(bend,fork,.54+.45*t)
  const a=T+(j===0?-1:1)*(.41+.65*R())+(R()-.5)*.62
  const reach=h*(.18+.10*R())*(j===1?.92:1)
  const elbow=shift(from,a+.21,reach*.44,reach*(.055+.145*R()))
  const tip=shift(elbow,a-.19,reach*.56,reach*(-.21+.18*R()))
  if(![from,elbow,tip].every(clear))continue
  const twig=new Mesh(seed+j*131,230),shadow=new Mesh(seed+j*347,70)
  twig.tube([from,elbow,tip],[r*.22,r*.127,.012],14,5,light*.91,0,a)
  for(let k=0;k<3;k++){
   const root=k===0?lerp(from,elbow,.81):lerp(elbow,tip,k*.38)
   const direction=a+(k%2?1:-1)*(.43+.78*R())
   const length=reach*(.42+.32*R()),width=length*(leafy?.82:.61)
   const rise=length*(-.24+.34*R()),kind=leafy?40:25,tint=light*(.82+.29*R()),camber=length*(.10+.10*R())
   const sprig=new Mesh(seed+k*419,45)
   sprig.spray(root,direction,length,width,rise,kind,tint,camber)
   const blade=sprig.pack()
   if(!clean(blade))continue
   twig.append(blade)
   if(k===1)shadow.append(blade)
  }
  const built=twig.pack()
  // Skin is rooted on the parent limb and only added when all branches
  // and foliage fit the same walkable corridor and terrain-clearance test.
  if(built.indices.length&&shadow.m>0&&clean(built)){m.append(built);sh.append(shadow.pack())}
 }
 return {mesh:m.pack(),shadow:sh.pack()}
}
