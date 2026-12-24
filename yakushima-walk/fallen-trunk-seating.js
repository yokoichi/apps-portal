// Refine only the exposed spans of existing branch-bearing fallen timber.
// The old, irregular trunk has a slight natural set at its contact points.
// Keep each original knot (especially the attached branch) and end ring.
// A log may bridge a small hollow; do not turn it into a ground-hugging vine.
const {abs,hypot,max,min,ceil}=Math
const interp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
export function seatVisibleTrunk(P,R,{groundY,path,limit,wetBank}){
 const original={points:P,radii:R}
 if(P.length!==4||abs(P[0][0]-path(P[0][2]))>7.35)return original
 const spans=P.slice(0,-1).map((a,i)=>{
  const b=P[i+1],n=ceil(hypot(a[0]-b[0],a[2]-b[2])/.21),r1=R[i],r2=R[i+1]
  const part=[]
  for(let j=0;j<=n;j++){
    const t=j/n,p=interp(a,b,t),r=r1+(r2-r1)*t,d=p[0]-path(p[2])
    if(abs(d)<limit(p[2])+.40||wetBank(d,p[2],.34))return null
    const gap=p[1]-r-groundY(p[0],p[2])
    part.push({p,t,r,gap})
  }
  return part
 })
 if(spans.some(x=>!x)||!spans.some(x=>x.some(p=>p.gap>.115)))return original
 const points=[P[0]],radii=[R[0]]
 for(let k=0;k<spans.length;k++){
  const s=spans[k],highest=max(...s.map(x=>x.gap))
  if(highest>.095){
    for(let j=1;j<s.length-1;j++){
      const {p,t,r,gap}=s[j]
      // Monotonic easing toward the actual uneven soil. Slight bridging
      // below the observed tolerance remains physically plausible.
      const neighbours=[s[j-1].gap,gap,s[j+1].gap]
      const target=max(0,.18*neighbours[0]+.64*gap+.18*neighbours[2]-.047)
      const ease=min(1,t*7,(1-t)*7)
      points.push([p[0],p[1]-min(.235,target)*ease,p[2]])
      radii.push(r)
    }
  }
  points.push(P[k+1]);radii.push(R[k+1])
 }
 return points.length>24?original:{points,radii}
}
