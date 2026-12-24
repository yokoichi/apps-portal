// Detail only the existing near-side fern sprays that the walk can see.
// True 3D pinnae share a curved rachis, and the low/high individual leaf
// folds preserve their thickness cue under the canopy. No new fern bases.
const {sin,cos,PI,abs,hypot,min,max}=Math
const sum=(a,b,k=1)=>a.map((v,i)=>v+k*b[i])
const sub=(a,b)=>sum(a,b,-1)
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x]
const unit=a=>{const n=hypot(...a)||1;return a.map(v=>v/n)}
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0)
export function realFernCandidate(p,angle,L,W,kind,path,floor,limit){
  if(kind!==5||L<.53||L>1.50||W<.28||p[2]<18||p[2]>423)return false
  const z=p[2],offset=p[0]-path(z),height=p[1]-floor(z)
  if(abs(offset)<limit(z)+.34||abs(offset)>3.8||height>1.25)return false
  // The fronds pointing into view are the ones that expose a flat card's edge.
  return abs(cos(angle))>.26&&
    (z>18&&z<31||z>40&&z<66||z>90&&z<125||z>145&&z<171||z>220&&z<319||z>342&&z<401)
}
export function packRealFern(m,p,a,L,W,rise,tint,bend,{path,limit,groundY,floor}){
  const A=[cos(a),0,sin(a)],B=[-sin(a),0,cos(a)]
  let seed=Math.round(p[0]*19237+p[2]*8837+a*7311)>>>0
  const R=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  const phase=R()*2*PI,fold=.11+.14*R()
  const at=t=>sum(sum(p,A,L*t),[0,1,0],rise*t+(bend-L*.025)*sin(PI*t))
  const tangent=t=>unit(sub(at(min(1,t+.008)),at(max(0,t-.008))))
  const free=([x,y,z])=>y>=groundY(x,z)-.018&&(abs(x-path(z))>limit(z)+.22||y<floor(z)+.16)
  const centers=[0,.10,.22,.35,.49,.63,.77,.90,1].map(at)
  if(!centers.every(free))return 0
  // Thin rachis rooted at existing spray base. Each pair's axis grows
  // from a distinct point, with no floating separate blade at its base.
  m.tube(centers,[.009,.008,.007,.006,.005,.004,.003,.002,.001].map(v=>v*L),51,4,tint*.77,0,a)
  let count=0
  const leaves=17+Math.floor(R()*3)
  for(let row=0;row<leaves;row++){
    for(const side of [-1,1]){
      const t=(row+.85+(side===1?.17:0))/leaves*.91,
        base=at(t),T=tangent(t),Up=unit(cross(B,T))
      const N=Up[1]<0?Up.map(v=>-v):Up
      const taper=sin(PI*Math.min(1,(t+.08)/1.08))**.63*(1-.40*t)
      const length=W*(.19+.36*taper)*(.83+.31*R())
      const pitch=(.13+.22*t)*(.76+.48*R())
      const wing=unit(sum(sum(B.map(v=>side*v),T,pitch),N,(R()-.45)*.38))
      let across=unit(cross(N,wing))
      const width=length*(.074+.049*R()),tone=tint*(.72+.31*R())*(.84+.16*t)
      const P=[],uvs=[],tri=[]
      const sections=8
      // Tapered pinna, fine angular edge serration and asymmetrical keel.
      for(let j=0;j<=sections;j++){
        const v=j/sections,profile=max(.024,sin(PI*v)**.63)*(1-.36*v)
        const tipDrop=length*(.055+.115*R()) // independent deterministic edge sculpture
        const mid=sum(sum(sum(base,wing,length*v),T,length*.20*v*v),N,
          length*.045*sin(v*PI)-tipDrop*v*v)
        const ridge=length*fold*.12*sin(v*PI)
        for(const s of [-1,0,1]){
          const notch=1+.105*cos(v*PI*10+phase+s*.87)+.048*sin(v*PI*5+row)
          const w=s===0?0:s*width*profile*notch*(s===1?.86:1)
          P.push(sum(sum(mid,across,w),N,s===0?ridge:-abs(w)*(.10+.14*v)))
          uvs.push([(s+1)*.5,v])
        }
        if(j)for(let k=0;k<2;k++){
          const f=(j-1)*3+k;tri.push([f,f+1,f+4],[f,f+4,f+3])
        }
      }
      if(!P.every(free))continue
      const normals=P.map(()=>[0,0,0])
      for(let [x,y,z] of tri){
        let n=cross(sub(P[y],P[x]),sub(P[z],P[x]))
        if(dot(n,N)<0)n=n.map(v=>-v)
        for(const k of [x,y,z])normals[k]=sum(normals[k],n)
      }
      const first=m.n
      for(let k=0;k<P.length;k++)m.point(P[k],unit(normals[k]),87,tone*(.92+.11*uvs[k][1]),...uvs[k])
      for(const [x,y,z] of tri)m.tri(first+x,first+y,first+z)
      count++
    }
  }
  return count
}
