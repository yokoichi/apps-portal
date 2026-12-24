// Replace the most visible large diamond-shaped fern blades with a
// genuine shallow curved lamina. The stalk and exact tip are retained;
// smaller blades keep the existing cheaper representation.
const {sin,cos,PI,hypot,max,min}=Math
export const closePinnaSite=(p,length,width,path,wetBank)=>
 p[2]>147&&p[2]<424&&length>.104&&width>.019&&Math.abs(p[0]-path(p[2]))<3.35&&!wetBank(p[0]-path(p[2]),p[2],.16)
const unit=a=>{const l=hypot(...a)||1;return a.map(v=>v/l)}
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x]
const sub=(a,b)=>a.map((x,i)=>x-b[i])
// On full close fronds, the stalk's rings pass through every actual
// pinna insertion. The fine rooted pinnae move from their own petioles,
// not independently of a broad moving card masquerading as their stem.
export const closeStalkSite=(p,size,path,wetBank)=>size>.50&&p[2]>147&&p[2]<424&&
 Math.abs(p[0]-path(p[2]))<3.7&&!wetBank(p[0]-path(p[2]),p[2],.16)
export function closeStalkKnots(point,slots,size){
 const times=Array.from({length:slots+2},(_,i)=>i/(slots+1))
 return {points:times.map(point),radii:times.map(t=>size*(.002+.010*(1-t)**.92))}
}
export function packClosePinna(m,p,a,L,W,rise,shade,roll=0){
 const points=[0,.23,.50,.76,1],C=cos(a),S=sin(a)
 const outline=t=>sin(PI*t)**.81
 const at=(t,s)=>{
   const scale=outline(t)*(1+.06*sin(5.2*t+a))
   const edge=W*scale*s*(s<0?.86:1.)
   const ridge=.064*L*sin(PI*t)
   const crest=.20*W*scale*(1-s*s)
   return [p[0]+C*L*t-S*edge,p[1]+rise*t+ridge+crest+edge*roll*.73,p[2]+S*L*t+C*edge]
 }
 const normal=(t,s)=>{
   const lo=max(0,t-.016),hi=min(1,t+.016)
   // At the very tip a finite interior sample defines the nearby frame.
   const tc=max(.03,min(.97,t)),sl=max(-1,s-.09),sh=min(1,s+.09)
   let n=unit(cross(sub(at(tc,sh),at(tc,sl)),sub(at(hi,s),at(lo,s))))
   if(n[1]<0)n=n.map(v=>-v)
   return n
 }
 const root=m.point(p,normal(0,0),87,shade*.91,.5,0.)
 const rows=[]
 for(const t of points.slice(1,-1)){
   const row=[]
   for(const s of [-1,0,1])row.push(m.point(at(t,s),normal(t,s),87,shade*(s===0?1.:.89+.05*s),.5+.5*s,t))
   rows.push(row)
 }
 const tip=m.point(at(1,0),normal(1,0),87,shade*.95,.5,1.)
 const [a0,b0,c0]=rows[0];m.tri(root,a0,b0);m.tri(root,b0,c0)
 for(let j=1;j<rows.length;j++)for(let k=0;k<2;k++)m.cell(rows[j-1][k],rows[j][k],rows[j][k+1],rows[j-1][k+1])
 const [a1,b1,c1]=rows.at(-1);m.tri(a1,tip,b1);m.tri(b1,tip,c1)
 return {root,tip,faces:12}
}
