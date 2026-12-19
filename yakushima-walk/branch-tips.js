// Real terminal foliage for the branches a walker can see up close.
// Card and far crown density remain independently budgeted.
const {PI,cos,sin,hypot,abs}=Math
const add=(a,b,k=1)=>a.map((x,i)=>x+k*b[i])
const sub=(a,b)=>add(a,b,-1)
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const norm=a=>{const n=hypot(...a)||1;return a.map(x=>x/n)}
const X=(a,k)=>a.map(x=>x*k)
function select(z){
 return (z>25&&z<72)||(z>151&&z<178)||(z>229&&z<254)||(z>270&&z<319)||(z>410&&z<429)
}
export const closeTreeTips=(d,z,r)=>select(z)&&abs(d)>1.83&&abs(d)<5.40&&r>.42
export function packBranchTips(m,from,az,length,rise,shade,seed,{path,floor,limit}){
 if(length>.01&&from[1]<=floor(from[2])+2.56)return 0
 const R=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const forward=[cos(az),0,sin(az)],out=[]
 const free=([x,y,z])=>y>floor(z)+2.60||abs(x-path(z))>limit(z)+.38
 const vector=(a,y)=>[cos(a),y,sin(a)]
 const middle=add(from,vector(az,rise*.62-.10),length*.44)
 const end=add(from,vector(az+.18,rise-.29),length*.85)
 if(![from,middle,end].every(free))return 0
 out.push({axis:[from,middle,end],angles:[az-.58,az+.55,az-.15],size:1})
 for(let k=0;k<2;k++){
  const side=k?-1:1,a=az+side*(.51+.34*R())
  const root=k?middle:add(from,sub(middle,from),.54)
  const tip=add(root,vector(a,-.22+.22*R()),length*(.31+.17*R()))
  const knot=add(root,sub(tip,root),.56);knot[1]+=.043
  if([root,knot,tip].every(free))out.push({axis:[root,knot,tip],angles:[a-side*.56,a+side*.56,a+.12],size:.82})
 }
 let leaves=0
 for(const {axis,angles,size} of out){
  const r=.013*size
  m.tube(axis,[r,r*.76,r*.23],44,5,shade,0,az+kphase(angles))
  for(let i=0;i<9;i++){
   const use=i<4?0:1,t=(use?(i-3)/5.35:(i+.59)/4.3)
   const root=add(axis[use],sub(axis[use+1],axis[use]),t)
   const h=angles[i===8?2:i%2]
   const len=(.085+.182*R()**.72)*size*(1-.40*i/9)
   const bow=(R()-.44)*.47
   const side=norm(vector(h+PI/2,bow)),blade=X(norm(vector(h,-.31+R()*.56)),len)
   const mid=add(root,blade,.49);mid[1]+=.17*len*(R()+.19)
   const width=len*(.085+R()*.125)
   const left=add(mid,side,-width),right=add(mid,side,width*.88)
   const tip=add(root,blade);tip[1]-=.13*len
   const ridge=add(mid,[0,1,0],len*.043)
   if(![root,left,right,ridge,tip].every(free))continue
   const tint=shade*(.66+.43*R())
   const n=norm(cross(sub(left,root),sub(tip,root))),v=m.n
   m.point(root,n,54,tint*.83,.5,0)
   m.point(left,n,54,tint,0,.50)
   m.point(ridge,norm(add(n,norm(vector(h+PI/2,.23)),.32)),54,tint*1.04,.5,.50)
   m.point(right,norm(add(n,norm(vector(h-PI/2,.12)),.36)),54,tint*.95,1.,.50)
   m.point(tip,n,54,tint,.5,1)
   m.tri(v,v+1,v+2);m.tri(v,v+2,v+3);m.tri(v+1,v+4,v+2);m.tri(v+2,v+4,v+3)
   leaves++
  }
 }
 return leaves
}
const kphase=a=>a[0]*.18+a[2]*.37
