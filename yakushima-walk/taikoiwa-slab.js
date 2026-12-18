// Overhanging granite shoulder beside the compressed path, with a
// rounded crown, long wet seam and geometrically buried support.
const {sin,cos,min,max,hypot,abs}=Math
const unit=(x,y,z)=>{const d=hypot(x,y,z)||1;return [x/d,y/d,z/d]}
const sub=(a,b)=>a.map((x,i)=>x-b[i])
const cross=(a,b)=>unit(a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0])
const GRANITE=10
export function summitShoulder(m,{floor,groundY,shelfTop,END}){
  const N=35,H=floor(END)
  const x0=4.18,z0=END-1.46
  // One continuous boulder. Lower rows are firm landings even where
  // there is an overhang between the cap and the footing.
  const rows=[[1.14,-.86],[1.08,-.45],[1.04,-.20],[1.035,-.111],[1.01,-.015],[1.00,.063],
              [.92,.168],[.83,.275],[.64,.386],[.37,.441],[.10,.451],[.007,.454]]
  const B=[]
  for(let j=0;j<rows.length;j++){
    const [w,y]=rows[j],out=[]
    for(let i=0;i<N;i++){
      const a=i*Math.PI*2/N,R=w*(1+.11*cos(a*3+.8)+.045*sin(a*7-j*.1))
      const X=1.57*sin(a)*R,Z=1.20*cos(a)*R+.37*X
      // Open a broad weathered toe into the existing platform on the
      // trail-facing side instead of narrowing into a round standing stone.
      const inward=max(0,-sin(a))
      const x=x0+X-.19*y-.245*max(0,1-j/5)*inward,z=z0+Z
      const crown=H-.32+y+.095*X-.154*Z+(w>.2?.064*sin(a*5.2+1)*w:0)
        -.076*inward*max(0,1-abs(j-6)/5)
      const footing=Math.max(groundY(x,z),shelfTop(x,z))
      const v=j===0?min(crown,footing-.22):j===1?min(crown,footing-.09):crown
      out.push([x,v,z])
    }
    B.push(out)
  }
  const vertices=[]
  for(let j=0;j<rows.length;j++)for(let i=0;i<N;i++){
    const a=B[j][(i+1)%N],b=B[j][(i+N-1)%N],z=B[min(j+1,rows.length-1)][i],lo=B[Math.max(0,j-1)][i]
    const n=cross(sub(a,b),sub(z,lo)),light=j===3||j===4?.68:.84+.14*j/(rows.length-1)
    vertices.push(m.point(B[j][i],n,GRANITE,light,i/N,j/(rows.length-1)))
  }
  // Wind around the perimeter; make the upper convex patch close into
  // the same body rather than a disconnected rectangle of rock.
  for(let j=1;j<rows.length;j++)for(let i=0;i<N;i++){
    const next=(i+1)%N,o=(j-1)*N,t=j*N
    const a=vertices[o+i],b=vertices[o+next],c=vertices[t+next],d=vertices[t+i]
    m.cell(a,b,c,d)
  }
}
