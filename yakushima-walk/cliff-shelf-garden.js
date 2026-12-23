// Clumps of divided fern fronds and leathery broadleaf shrubs seated at
// sampled granite shelf points. No camera-facing cards, no new resources.
const {sin,cos,PI,hypot,abs}=Math
const mix=(p,q,t)=>p.map((a,i)=>a+(q[i]-a)*t)
const norm=(x,y,z)=>{const d=hypot(x,y,z)||1;return [x/d,y/d,z/d]}
const shift=(p,a,r,y)=>[p[0]+cos(a)*r,p[1]+y,p[2]+sin(a)*r]
const stem=51,fern=58,broad=54
const profiles={3:[.04,1.,.025],4:[.045,.91,.75,.025]}
function blade(m,a,b,w,bend,shade,kind,phase){
 const dx=b[0]-a[0],dz=b[2]-a[2],h=hypot(dx,dz)||1,ux=dz/h,uz=-dx/h
 const rows=kind===broad?4:3
 for(let j=0;j<rows;j++){
  const t=j/(rows-1),s=sin(PI*t),p=mix(a,b,t),W=w*profiles[rows][j],roll=.22*sin(phase+t*2.81)
  p[1]+=bend*s
  for(let k=-1;k<=1;k++){
   const y=p[1]+W*(.53*(1-k*k)+roll*k)*s
   const n=norm(-dx/h*(b[1]-a[1]+PI*bend*cos(t*PI))/h+ux*(k*.36-roll)*s,1,
     -dz/h*(b[1]-a[1]+PI*bend*cos(t*PI))/h+uz*(k*.36-roll)*s)
   const i=m.point([p[0]+W*k*ux,y,p[2]+W*k*uz],n,kind,shade*(.88+.19*t+.045*sin(phase+k)),k*.5+.5,t)
   if(j&&k!==-1)m.cell(i-4,i-3,i,i-1)
  }
 }
}
export function shelfPlant(site,{Mesh,groundY,path,wetBank,random}){
 const {p,n,size,seed,broadleaf}=site,R=random(seed),m=new Mesh(seed,800)
 const d=p[0]-path(p[2]),toward=d>0?PI:0,turn=toward+(R()-.5)*1.4,tint=.70+.22*R()
 const rooted=p.map((x,i)=>x-n[i]*.095)
 const at=(a,r,h)=>shift(p,a,r,h)
 for(let j=0;j<(broadleaf?4:5);j++){
  const angle=turn+(j===0?0:j%2?-.72*j:.53*j)+(R()-.5)*.28
  const length=size*(.73+.36*R()),rise=size*(broadleaf?.55+.42*R():.36+.22*R())
  const arc=t=>at(angle+.18*sin(t*3.4),length*(broadleaf?.40*t+.35*t*t:t*.92),broadleaf?
    rise*(1.65*t-.65*t*t):rise*sin(PI*.86*t)+.10*t)
  const points=[rooted,...Array.from({length:5},(_,k)=>arc((k+1)/5))]
  m.tube(points,points.map((_,k)=>size*(.0025+(broadleaf?.011:.010)*(1-k/6))),stem,4,tint*.84,0,j*.71)
  for(let k=1;k<6;k++){
   const t=k/6,q=arc(t)
   for(const side of broadleaf?[(j+k)%2?-1:1]:[-1,1]){
    const az=angle+side*(1.27-.54*t)+.22*(R()-.5)
    const lengthLeaf=size*(broadleaf?.27+.18*R():(.13+.27*sin(PI*t**.72))*(.87+.20*R()))
    const tip=shift(q,az,lengthLeaf,size*(broadleaf?.008+.105*R():-.07*t+.035*R()))
    const a=shift(q,az,lengthLeaf*(broadleaf?.14:.025),.007)
    blade(m,a,tip,lengthLeaf*(broadleaf?.34+.055*R():.15+.049*R()),lengthLeaf*.115,tint*(.87+.23*R()),broadleaf?broad:fern,az+t)
    if(broadleaf)m.tube([q,a],[size*.004,size*.002],stem,3,tint*.81,0,az)
   }
  }
 }
 const mesh=m.pack()
 for(let i=0;i<mesh.vertices.length;i+=10){
  const [x,y,z]=mesh.vertices.subarray(i,i+3),d=x-path(z)
  if(abs(d)<6.98||z<49.02||z>109.58||wetBank(d,z,.41)||y<groundY(x,z)-.18)return null
 }
 return mesh
}
export function packShelfGarden(m,sites,env,maxTriangles=5600){
 let total=0,roots=[]
 // Skip dense repeats; prefer the shelf nearest the bridge sightline and
 // preserve clear water, distinctive fractures, and real exposed stone.
 for(const site of sites){
  if(roots.some(p=>hypot(p[0]-site.p[0],p[1]-site.p[1],p[2]-site.p[2])<1.15))continue
  const mesh=shelfPlant(site,env)
  if(!mesh||total+mesh.indices.length/3>maxTriangles)continue
  total+=mesh.indices.length/3;m.append(mesh);roots.push(site.p)
 }
 return roots
}
