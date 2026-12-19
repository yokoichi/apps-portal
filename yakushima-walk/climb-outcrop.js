// Exposed, in-place granite on the steep ascent. These are faces of
// the hillside, not discrete cuboids perched on it. Each lower row
// penetrates the real rendered terrain well below the lowest seam.
const {sin,cos,abs,min,max,hypot,atan2,PI}=Math
const TAU=PI*2
const lerp=(a,b,t)=>a+(b-a)*t
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const sub=(a,b)=>a.map((x,i)=>x-b[i])
const normal=p=>{const q=hypot(...p)||1;return p.map(x=>x/q)}
// Keep the earlier outline at the few established trunk pockets where
// the changed crown would otherwise cover the same rooted trunk. Points
// are in scene coordinates, matched narrowly so neighbouring faces stay.
const trunkPockets=[
 [-11.901,487.370],[-1.169,515.217],[4.407,476.401],
 [-2.122,461.388],[3.343,521.949],[6.267,469.713],
 [-3.926,496.591],[-14.201,496.367],[-9.412,520.145],
]
export function clearOfClimbTrunks(x,z){
 return !trunkPockets.some(([a,b])=>abs(x-a)<.105&&abs(z-b)<.106)
}
const profiles=[
 [1.04,-.27],[1.02,-.146],[.99,-.032],[.937,.096],
 [.819,.226],[.642,.396],[.413,.569],[.211,.672],[.013,.703],
]
export function climbOutcropShape(x,z,rx,ry,rz,seed,twist,{groundY,path,limit}){
 const bed=groundY(x,z)
 const dx=groundY(x-.32*rx,z)-groundY(x+.32*rx,z)
 const dz=groundY(x,z-.31*rz)-groundY(x,z+.31*rz)
 const magnitude=hypot(dx,dz)
 // The largest forms can traverse several coarse triangles. Extend
 // their buried skirt further where the convex edge crosses a dip.
 const sink=max(0,max(rx,rz)-1.03)*.29
 const down=magnitude>1e-4?[dx/magnitude,dz/magnitude]:[cos(seed),sin(seed)]
 const facing=atan2(down[1],down[0])
 // Some rock fractures run across the grade, others angle with their
 // bed. A damp side remains visible without repeating the same facade.
 const skew=facing+(1.06+.71*sin(seed*1.73))+twist*.71
 const s=sin(skew),c=cos(skew)
 const interior=abs(x-path(z))<6.25
 const N=interior?(rx>1.08?11:10):8
 const bands=(interior?[0,1,2,3,4,6,8]:[0,2,3,5,8]).map(i=>profiles[i])
 const rows=bands.map(([radius,h],j)=>{
   const cap=j/(bands.length-1)
   const shift=rx*(.086+.076*sin(seed*1.9))*sin(cap*2.48)
   const row=[]
   for(let i=0;i<N;i++){
     const a=i*TAU/N+twist*.51
     const rough=1+.094*sin(3*a+seed)*cos(.23*j)+.062*cos(5.3*a-.7*seed)+.038*sin(9.*a+.72*j)
     const u=(rx*cos(a)+rz*.17*sin(a+seed*.63))*radius*rough
     const w=rz*sin(a)*radius*rough
     const Z=z+s*u+c*w+down[1]*shift
     const px=x+c*u-s*w+down[0]*shift
     const d=px-path(Z)
     const X=path(Z)+Math.sign(x-path(z))*max(abs(d),limit(Z)+.62)
     const g=groundY(X,Z)
     const erosion=(.092*cos(2*a+seed)+.041*sin(5*a+.79*j+seed)-.037*cos(a*7-.41*j))
       *sin(PI*cap)*ry
     const localPlane=lerp(g,bed,min(.54,max(0.,cap-.31)*.66))
     const top=localPlane+ry*h+erosion
     const Y=h<-.20?g-.185-ry*.145-sink:h<-.10?g-.102-ry*.081-sink*.81:h<0?g-.026-sink*.74:top
     row.push([X,Y,Z])
   }
   return row
 })
 return {rows,bed}
}
function addShape(m,rows,seed,shade,kind,rim){
 const N=rows[0].length,K=rows.length,index=m.n,tufts=[]
 for(let j=0;j<K;j++)for(let i=0;i<N;i++){
   const p=rows[j][i],q=rows[j][(i+1)%N],a=rows[j][(i+N-1)%N]
   const u=rows[min(K-1,j+1)][i],d=rows[max(0,j-1)][i]
   let n=normal(cross(sub(q,a),sub(u,d)))
   if(j>=K-2&&n[1]<0)n=n.map(x=>-x)
   if(j<K-2){
     const radial=sub(p,rows[K-1][i]),D=n[0]*radial[0]+n[2]*radial[2]
     if(D<0)n=n.map(x=>-x)
   }
   const h=j/(K-1),tone=shade*(.87+.12*h+.063*sin(seed+i*.79+j*.51))
   const v=m.point(p,n,kind,tone,seed+i/N,h*2-1)
   if(j){
     const b=index+j*N+(i+1)%N
     m.cell(v-N,v,b,b-N)
   }
   if(rim&&h>.52&&h<.96&&n[1]>.52&&sin(i*2.71+j*.81+seed)>.68&&tufts.length<3){
     tufts.push([p.map((x,k)=>x+n[k]*.004),n,.038+.044*rim,.79+.10*h,Math.floor(114213+17377*seed+731*i+313*j),true])
   }
 }
 if(N>0){
   const cap=rows[K-1]
   const end=normal(cross(sub(cap[2],cap[0]),sub(cap[4],cap[0])))
   const n=end[1]>0?end:end.map(x=>-x)
   const head=cap.reduce((p,q)=>p.map((x,k)=>x+q[k]/N),[0,0,0])
   const P=m.point(head,n,kind,shade,seed,1)
   for(let j=0;j<N;j++)m.tri(P,index+(K-1)*N+(j+1)%N,index+(K-1)*N+j)
 }
 for(const t of tufts)m.tuft(...t)
}
export function packClimbOutcrop(m,x,z,rx,ry,rz,kind,shade,detail,rim,env){
 const seed=m.R()*8,twist=m.R()*.72-.36
 const rings=(detail>=10?7:detail>=7?5:3)+1
 // Spend exactly the old primitive's random draws. Neighbour boulders,
 // cedar positions, foliage and roots stay byte-identical to the base.
 for(let j=0;j<2*detail*rings;j++)m.R()
 const {rows,bed}=climbOutcropShape(x,z,rx,ry,rz,seed,twist,env)
 addShape(m,rows,seed,shade,kind,rim)
 return bed
}
