import {heroGroveAxis,roundedHeroBole,heroGroveSite} from './ancient-grove-silhouette.js?v=20261224.1'
import {addCedarShoot} from './cedar-shoot-mesh.js?v=20261220.1'
// Original composition for the moss valley. Each buttress is a flared
// sheet of bark with both edges in the earth, not a cylinder laid on top.
// The playable tread and the optional Blender rock are separate assets.
const BARK=47,BUTTRESS=44,MOSS=45,NEEDLE=25,BROAD=40,ROCK=1
const {cos,sin,max,min,PI}=Math
const TAU=PI*2
const mix=(a,b,t)=>a+(b-a)*t
const shift=(p,x,y,z)=>[p[0]+x,p[1]+y,p[2]+z]
const planar=(a,b,f)=>a.map((n,i)=>mix(n,b[i],f))
const situated=(p,angle,run,height=0)=>shift(p,cos(angle)*run,height,sin(angle)*run)
const trees=[
  // z, trail-side offset, diameter factor, height, lean x/z, branch azimuths
  [265.7,-4.24,1.04,13.1,1.61,.80,[.17,1.02,3.42,5.24]],
  [276.50, 6.11,.87,12.2,-1.41,1.3,[2.92,3.87,5.6]],
  [286.0,-5.88,1.52,16.1,2.58,-.67,[.39,1.61,2.29,5.68]],
  [292.1, 4.69,1.29,13.8,-2.29,1.74,[3.63,2.40,5.48,1.63]],
  [302.9,-4.87,.95,14.4,1.62,2.05,[.07,1.43,4.89,3.16]],
  [315.8, 5.18,1.14,14.9,-1.7,-1.94,[2.87,1.12,5.08,3.69]],
  [329.0,-6.43,1.23,16.8,2.58,2.35,[.51,5.42,1.19,3.84]]
]
const shape=[[-1,-.05],[-.65,.25],[-.25,.72],[.05,1.], [.34,.79],[.69,.31],[1,-.05]]
function belowTrail(p,env) {
  const {path,floor,limit}=env,z=p[2]
  if(Math.abs(p[0]-path(z))<limit(z)+.34)p[1]=min(p[1],floor(z)+.12)
  return p
}
function buttress(m,p,w,a,run,phase,env,R){
  const {groundY,path,fern}=env
  const rows=[],nr=8,tint=.66+.19*R()
  for(let j=0;j<=nr;j++){
    const t=j/nr,angle=a+phase*t*.49+sin(t*PI)*.19
    const length=w*.30+run*t
    const center=situated(p,angle,length)
    const cross=angle+PI/2
    const spread=w*(.54-.42*t)*(.88+.21*sin(j*1.86+phase))
    const height=w*(1.68*(1-t)**2.25+.090*sin(t*PI))*(.93+.09*cos(j*1.87))
    const carved=sin(t*9.5+phase)*.065
    const row=shape.map(([u,h],i)=>{
      const q=situated(center,cross,spread*(u+carved),0)
      const fissure=.08*sin(i*2.46+j*1.63+phase)*w*(1-t)*sin((i/6)*PI)
      // Both bottom skin seams meet the same triangles displayed as soil.
      q[1]=groundY(q[0],q[2])-.09+height*h+fissure
      return belowTrail(q,env)
    })
    rows.push(row)
  }
  const ncol=shape.length
  for(let j=0;j<=nr;j++){
    const t=j/nr
    for(let i=0;i<ncol;i++){
      const side=rows[j][min(i+1,ncol-1)],inner=rows[j][max(i-1,0)]
      const along=rows[min(j+1,nr)][i],before=rows[max(j-1,0)][i]
      const [a,b,c]=side.map((v,k)=>v-inner[k]),[d,e,f]=along.map((v,k)=>v-before[k])
      const x=b*f-c*e,y=c*d-a*f,z=a*e-b*d,l=Math.hypot(x,y,z)||1
      const v=tint*(.88+.12*sin(i*1.9+phase))*(.81+.13*sin(t*PI)+.09*(i>1&&i<5))
      const k=m.point(rows[j][i],[x/l,y/l,z/l],BUTTRESS,v,i/(ncol-1)*w,t*run)
      if(j&&i)m.cell(k-ncol-1,k-ncol,k,k-1)
    }
  }
  // Exposed pockets on the root's upper shoulder; their centers are
  // inside the exact previous mesh row, including in the shadow side.
  for(let j=1;j<nr-1;j++){
    if(R()>.49)continue
    const t=rows[j][R()<.5?2:4]
    const d=Math.abs(t[0]-path(t[2]))
    if(d<1.37||t[1]-groundY(t[0],t[2])<.065)continue
    const size=w*(.11+R()*.155)*(1-j/nr*.58)
    m.rock(shift(t,0,-size*.11,0),size,size*.38,size*.84,MOSS,.72+.21*R(),7,0,'attached')
    if(j===3&&R()<.5)fern(m,shift(t,0,-.025,0),.29+R()*.27)
  }
}
function greenBough(m,axis,widths,start,length,a,rise,R,env){
  const origin=axis[start],bend=situated(origin,a+.35,length*.36,rise*.37-.58)
  const knot=situated(bend,a-.20,length*.29,rise*.44)
  const tip=situated(knot,a+.41,length*.35,rise*.26-.67)
  const r=widths[start]*.43
  m.tube([origin,bend,knot,tip],[r,r*.66,r*.36,.028],BARK,11,.78+.19*R(),.34)
  for(let j=0;j<8;j++){
    const t=.25+R()*.72
    const c=t<.55?planar(bend,knot,t/.55):planar(knot,tip,(t-.55)/.45)
    const w=(j%2?1:-1)*(.56+R()*1.0)
    const ext=(.76+R()*1.86)*(1.04-t*.29)
    const elbow=situated(c,a+w,ext*.55,.22+R()*.54)
    const leaf=situated(elbow,a+w*1.25,ext*.45,-.44+R()*.82)
    if(j%2===0){
      m.tube([c,elbow,leaf],[r*.31,.058,.011],BARK,6,.74,0,R()*8)
      if(origin[2]>272&&origin[2]<313&&j%4===0){
        const nearTip=planar(elbow,leaf,.76)
        const seed=Math.trunc(4211*origin[2]+671*elbow[0]+901*j)
        addCedarShoot(m,nearTip,a+w*.97,.84+.29*Math.abs(sin(seed)),.86,seed,env)
      }
    }
    for(let f=0;f<4;f++){
      const p=f===0?elbow:f<3?leaf:planar(c,elbow,.67)
      const len=.78+R()*1.34,h=(R()-.48)*len*.88
      const d=a+(f-1.6)*1.28+w*.5
      const kind=(j+f)%4===0?NEEDLE:BROAD
      m.spray(p,d,len,len*(.54+R()*.49),h,kind,.79+.40*R(),len*.24)
    }
  }
}
function cedar(m,[z,d,w,height,lx,lz,angles],env) {
  const {groundY,path,random,fern}=env
  const x=path(z)+d,p=[x,groundY(x,z),z],R=random(853143+Math.round(z*583))
  let axis=[shift(p,0,-w*.68,0),shift(p,-.12*w,.17*w,.12*w),
    shift(p,lx*.14,2.1*w,lz*.17),shift(p,lx*.32,height*.32,lz*.28),
    shift(p,lx*.73,height*.57,lz*.53),shift(p,lx*.9,height*.78,lz*.89),
    shift(p,lx*1.23,height,lz*1.11)]
  const widths=[1.09,1.06,.65,.52,.43,.23,.047].map(t=>t*w)
  if(heroGroveSite(z)){
    axis=heroGroveAxis(axis,p,z,height)
    const shade=.81+.11*R(),phase=R()*12
    const sculpt=roundedHeroBole(axis,widths,phase)
    m.tube(sculpt.points,sculpt.radii,BARK,23,shade,.48,phase)
  }else m.tube(axis,widths,BARK,19,.81+.11*R(),.54,R()*12)
  const twist=R()*TAU
  for(let j=0;j<6;j++){
    const rad=twist+TAU*j/6+R()*.39
    buttress(m,p,w,rad,w*(1.21+R()*2.18),R()-.5,env,R)
  }
  for(let i=0;i<angles.length;i++){
    const a=angles[i],lightGap=z>297&&z<307&&i===0
    const start=i%3===2||lightGap?4:3
    const length=(i===0&&!lightGap?.49:.36)*height*(.80+R()*.24)
    const rise=(R()-.17)*3.61+(lightGap?2.48:(i%3)*.43)
    greenBough(m,axis,widths,start,length,a,rise,R,env)
  }
  // A separate leader with an asymmetric silhouette and a sparse tip.
  const left=angles[1],base=axis[2],middle=situated(axis[3],left,w*1.24,w*.36)
  const upper=situated(axis[4],left,height*.26,height*.073),fork=situated(axis[5],left-.39,height*.33,height*.05)
  m.tube([base,middle,upper,fork],[w*.38,w*.31,w*.20,w*.033],BARK,11,.81,.52,R()*11)
  for(let j=0;j<12;j++){
    const t=.33+R()*.67,site=planar(middle,fork,t)
    const origin=planar(upper,fork,t*.87)
    const near=planar(site,origin,.74)
    const a=left+j*2.39,len=.78+R()*1.45
    m.spray(near,a,len,len*.83,(R()-.25)*1.4,j%4?BROAD:NEEDLE,.87+.33*R(),.29)
  }
  if(z>281&&z<293){
    // Low waxy broadleaf clusters grow out of the flares, with gaps
    // between their silhouettes rather than filling the walk with cards.
    const side=z<290?1:-1
    const stem=shift(p,.48*side,.68*w,.79*w)
    const branch=shift(stem,.94*side,.37+.24*R(),.46)
    const low=shift(branch,.69*side,.14+.22*R(),.78)
    if(Math.abs(low[0]-path(low[2]))>1.24){
      m.tube([stem,branch,low],[w*.080,.045,.009],BARK,6,.67,0,R()*10)
      for(let j=0;j<7;j++){
        const q=planar(branch,low,.09+j*.13)
        m.spray(q,.91*j+side*.6,.39+R()*.76,.32+R()*.51,
          (R()-.3)*.7,BROAD,.78+.38*R(),.21)
      }
    }
  }
  // Fallen leathery leaf layers and small bright fern heads stay low, so
  // the view behind a canted trunk isn't filled by duplicated tall cedar.
  for(let i=0;i<12;i++){
    const a=twist+i*2.3904,r=w*(.78+R()**.78*2.70)
    const q=situated(p,a,r)
    if(Math.abs(q[0]-path(q[2]))<1.52)continue
    q[1]=groundY(q[0],q[2])-.025
    if(i%3===0)fern(m,q,.41+R()*.44)
    else{
      const k=.25+R()*.60
      const thickness=k*(.55+.38*R())
      m.rock(shift(q,0,-thickness*.28,0),k,thickness,k*(.69+R()*.24),ROCK,.69+.23*R(),8,.69)
      const green=k*(.31+.19*R())
      m.rock(shift(q,0,thickness*.45,0),green,green*.36,green*.72,MOSS,.81,7,0,'attached')
    }
  }
}
const understory=[
  [271.2, 1.91,.62], [275.9,-2.16,.76], [280.9,2.43,.85],
  [282.9,-2.48,.72], [284.9,2.4,.66], [288.2,-1.94,.56],
  [289.4,2.09,.72], [294.6,-2.49,.77], [300.9,3.05,.85],
  [303.7,-2.29,.61], [309.6,-2.35,.78], [314.1,2.31,.74],
  [322.2,-2.48,.63], [328.2,2.39,.57]
]
// The leathery lower-storey leaf has a rounded shoulder and finer
// asymmetric outline; real curvature at the rounded surface determines
// the normals. Same seed, stalk, tip, foliage locations and clear path.
function foldedLeaf(m,p,a,len,width,rise,bias,shade,env){
  const phase=sin(p[0]*3.81+p[2]*.62+a)
  const cast=(t,u)=>{
    const envelope=sin(PI*t)**.72
    const form=1+.075*sin(t*8.9+phase)+.038*u*sin(t*12.8+phase)
    const w=envelope*width*u*form
    const arch=rise*(.44*sin(t*PI)+t)
    const crest=(1-u*u)*.21*width*envelope
    const curl=width*.08*u*envelope*sin(t*8.6+phase)
    return belowTrail(shift(p,cos(a)*len*t-sin(a)*w,arch+crest+bias*w+curl,
      sin(a)*len*t+cos(a)*w),env)
  }
  const normal=(t,u)=>{
    const s=Math.max(.027,Math.min(.973,t))
    const l=cast(Math.max(0,s-.016),u),r=cast(Math.min(1,s+.016),u)
    const A=cast(s,Math.max(-1,u-.09)),B=cast(s,Math.min(1,u+.09))
    const u0=r.map((v,i)=>v-l[i]),u1=B.map((v,i)=>v-A[i])
    let n=[u1[1]*u0[2]-u1[2]*u0[1],u1[2]*u0[0]-u1[0]*u0[2],u1[0]*u0[1]-u1[1]*u0[0]]
    const mag=Math.hypot(...n)||1
    if(n[1]<0)n=n.map(x=>-x)
    return n.map(x=>x/mag)
  }
  const views=[0,.16,.33,.54,.76,1]
  for(let i=0;i<views.length;i++){
    const t=views[i]
    for(const u of [-1,0,1]){
      const q=m.point(cast(t,u),normal(t,u),49,shade*(1-.13*Math.abs(u)),(u+1)*.5,t)
      if(i&&u!==-1)m.cell(q-4,q-3,q,q-1)
    }
  }
}
function waxFern(m,[z,d,s],env){
  const {path,groundY,random}=env,x=path(z)+d,H=groundY(x,z)
  const root=[x,H-.062,z],R=random(Math.round(97437+z*16245)),phase=R()*TAU
  const fronds=R()<.41?4:5
  for(let j=0;j<fronds;j++){
    const a=phase+j*2.399+.28*R(),len=s*(.50+R()*.88),rise=(.26+R()*.66)*s
    const bend=(R()-.23)*.74,turn=R()>.5?1:-1
    const axis=t=>{
      const q=situated(root,a+t*bend,len*t,rise*(.71*sin(t*2.74)+t*.52))
      return belowTrail(q,env)
    }
    m.tube([root,axis(.21),axis(.47),axis(.72),axis(1)],[.024,.019,.013,.007,.002].map(t=>t*s),BARK,5,.68,0,R()*7)
    for(let i=0;i<6;i++){
      const t=.20+i*.120,stalk=axis(t)
      for(const side of [-1,1]){
        const w=(.075+.13*sin(PI*t))*(.81+.33*R())*s
        const at=shift(stalk,0,.0015+(side===turn?.003:.0),0)
        const angle=a+t*bend+side*(1.04-.44*t)+.16*(R()-.5)
        foldedLeaf(m,at,angle,w*(.87+.31*R()),w*(.115+.089*R()),
          w*(.35-.43*t+.32*(R()-.5)),(R()-.5)*.85,.89+.18*R(),env)
      }
    }
    foldedLeaf(m,axis(.87),a+bend,len*.17,len*.023,len*.041,bend*.42,1.02,env)
  }
}
export function paintAncientGrove(m,base,env) {
  if(base>329||base+24<265)return
  const rng=m.R
  try{
    m.R=env.random(180731+base*7027)
    for(const tree of trees)if(tree[0]>=base&&tree[0]<base+24)cedar(m,tree,env)
    // Old shapes are an offline fallback, not a second set of plants
    // between the individual Blender leaflets.
    if(!env.nativeFlora)for(const plant of understory)
      if(plant[0]>=base&&plant[0]<base+24)waxFern(m,plant,env)
  }finally{m.R=rng}
}
