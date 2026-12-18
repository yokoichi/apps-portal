// Low moss cushions grow out of the actual boulder / bark normal.
// One irregular cap and short leaves replace dark solid diamond cards.
const {sin,cos,PI,hypot}=Math
const TAU=2*PI,FIBRIL=28
const unit=(x,y,z)=>{
  const h=hypot(x,y,z)||1
  return [x/h,y/h,z/h]
}
const cross=([a,b,c],[d,e,f])=>unit(b*f-c*e,c*d-a*f,a*e-b*d)
export function mossFibrils(m,p,n,scale,shade,R,stony=false){
  const B=cross(n,Math.abs(n[1])>.9?[1,0,0]:[0,1,0]),A=cross(B,n)
  const point=(x,y,z)=>p.map((v,i)=>v+x*A[i]+y*B[i]+z*n[i])
  const contour=(x,y,f)=>unit(n[0]+f*(x*A[0]+y*B[0]),n[1]+f*(x*A[1]+y*B[1]),n[2]+f*(x*A[2]+y*B[2]))
  const size=scale*(.43+.49*R())*(stony?.73:1.),turn=TAU*R(),tone=shade*(.85+.15*R()),count=7
  const crown=stony?-1:m.point(point(.032*size,0,.21*size),n,FIBRIL,tone,0,.66)
  const rings=[]
  for(let i=0;i<count;i++){
    const a=turn+i*TAU/count+.20*(R()-.5),c=cos(a),s=sin(a)
    const w=size*(.53+.68*R()),offset=.019*size*sin(i*2.4+a)
    const rimTone=tone*(.90+.10*R())
    if(!stony)rings.push(m.point(point(w*c,w*s,-size*.125+offset),contour(c,s,.23),FIBRIL,rimTone,i/count,.25))
    if(i===2)continue
    // A jagged fringe is useful very close. Its short tips retain the
    // surface orientation, so sunlight never renders black flat polygons.
    const k=(.32+.47*R())*w,side=size*(.10+.067*R())
    const a0=point(k*c-side*s,k*s+side*c,(stony?-.12:.10)*size)
    const a1=point(k*c+side*s,k*s-side*c,(stony?-.08:.057)*size)
    const a2=point(c*(k+.38*w)+s*.13*w,s*(k+.42*w)-c*.13*w,size*(.23+.37*R()))
    const b=m.point(a0,contour(c,s,.30),FIBRIL,tone*.98,.14,.36)
    const d=m.point(a1,contour(c,s,.39),FIBRIL,tone*.84,.91,.36)
    const e=m.point(a2,contour(c,s,.63),FIBRIL,tone*1.12,.48,.97)
    m.tri(b,d,e)
  }
  if(!stony)for(let j=0;j<count;j++)m.tri(crown,rings[j],rings[(j+1)%count])
}
