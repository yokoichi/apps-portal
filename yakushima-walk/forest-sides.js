import {realNeedleSite,realNeedleSpray} from './real-needle-spray.js?v=20261224.2'
import {ravineCedarLeader,ravineLeaderSite,ravineCrownPose} from './ravine-depth-canopy.js?v=20261224.2'
import {ravineCrownSkirts,ravineSkirtSite} from './ravine-crown-skirts.js?v=20261224.2'
import {evergreenDetailSite,addEvergreenSprig} from './hanging-evergreen.js?v=20261220.1'
import {steepRoot} from './ravine-profile.js?v=20261218.3'
import {isHighCanopyGap} from './beam-paths.js?v=20261218.3'
// A pair of thin forest strips, not a forest painted over the entire valley.
// Three staggered bands are visible from the trail in either direction.
import {path,floor,limit} from './trail.js?v=7'
import {Mesh,SPAN,STRIDE,groundY,wetBank,random} from './world.js?v=20261224.4'

export const SIDE_SPAN=SPAN
const BARK=2,LOG=14,ROOT=31,LEAF=6,NEEDLE=25,BROAD=40
const {abs,cos,sin,hypot,max,min,PI}=Math
const TAU=2*PI
const shift=([x,y,z],a,d,h=0)=>[x+cos(a)*d,y+h,z+sin(a)*d]
const interpolate=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)

// Keep the river banks, bridge, ford, hut clearing, landmark close-ups
// and summit outside the new pass; these are intentional breathing spaces.
export function forestAllowed(d,z){
  const s=abs(d)
  const ravine=z>=50&&z<92
  if(z<24||z>=540||s<2.95||s>(ravine?25.0:19.)||wetBank(d,z,2.3))return false
  if(ravine&&s<9.14||d>13.4&&d<19.8&&z>80.3&&z<87.1)return false
  if(z<49&&s<4.16)return false
  if(z>116&&z<145)return false
  if(z>147&&z<169&&s<8.7)return false
  if(z>201&&z<232&&(d>0||s<7.5))return false
  if(z>234&&z<250&&s<8.5)return false
  if(z>398&&z<420&&s<6.8)return false
  // The middle and back layers deepen the moss grove without screening
  // its mossy foreground boulders and distinctive leaning cedars.
  if(z>268&&z<317&&s<4.15)return false
  return true
}
function isOpen([x,y,z],r){
  return abs(x-path(z))<limit(z)+r+.48&&y>floor(z)-r+.08
    &&y<floor(z)+r+2.38
}
function clearBranch(a,b,r){
  const n=max(2,Math.ceil(hypot(...b.map((x,i)=>x-a[i]))/.43))
  for(let i=0;i<=n;i++)if(isOpen(interpolate(a,b,i/n),r))return false
  return true
}

function tree(m,p,r,h,layer,casters,nearShoots,compact=false){
  const R=m.R,az=R()*TAU,lean=(R()-.22)*h*.117
  const leafy=R()<.54,light=.64+.34*R(),sides=layer===0?7:layer===2&&compact?3:5
  const bend=shift(p,az,lean*.23,h*(layer===0?.23:.29)), fork=shift(p,az+.32,lean*.54,h*.56)
  const crown=shift(p,az,lean*.89,h*.83),tip=shift(p,az-.24,lean,h)
  const heel=shift(p,az+PI,r*.14)
  m.tube([heel,bend,fork,crown,tip],[r*1.49,r*.93,r*.71,r*.39,r*.065],BARK,sides,light,r*1.5,undefined,true)
  // The foreground saplings flare into the very same terrain triangles.
  if(layer===0)for(let k=0;k<3;k++){
    const a=az+k*2.39,stem=shift(p,a,r*.49,r*2.2)
    const middle=shift(p,a+.2,r*(1.42+R()*.4))
    const end=shift(p,a-.25,r*(2.3+R()*1.2))
    middle[1]=groundY(middle[0],middle[2])+.026
    end[1]=groundY(end[0],end[2])-.13
    if(clearBranch(stem,middle,r*.36)&&clearBranch(middle,end,r*.22))
      m.tube([stem,middle,end],[r*.37,r*.19,r*.045],ROOT,4,light*.95)
  }
  // Staggered boughs, dipped secondary foliage, mixed sugi and broadleaf.
  // No upright billboard follows the camera, so turning reveals real depth.
  for(let k=0;k<(layer===2?4:5);k++){
    const a=az+2.39996*k+.43*R(),reach=h*(.13+.135*R())*(1-k*.063)
    if(k<2&&layer===0)hangingSpray(m,p,bend,a,r,h,light,leafy,k===0,nearShoots)
    const from=k<3?interpolate(bend,fork,.29+k*.24):interpolate(fork,crown,.28+(k-3)*.48)
    const turn=shift(from,a+.31,reach*.48,reach*(.02+.15*R()))
    const to=shift(turn,a,reach*.52,reach*(-.09+.19*R()))
    if(!clearBranch(from,turn,r*.55)||!clearBranch(turn,to,.31))continue
    if(layer<2||k<2)m.tube([from,turn,to],[r*.32,r*.18,.014],LOG,layer===2&&compact?3:4,light)
    // Distant cards still need their parent bough: the old lowest-cost
    // layer omitted it while rendering sprays at turn and tip. A slim
    // three-sided twig reconnects those sprays without changing the RNG.
    else m.tube([from,turn,to],[r*.23,r*.13,.010],LOG,3,light,0,a)
    const sprays=layer===0?5:layer===1?4:3
    for(let i=0;i<sprays;i++){
      const s=interpolate(turn,to,(i%3)*.5)
      const angle=a+(i%2?1:-1)*(.54+.85*R())
      const run=h*(.115+.092*R()),rise=run*(-.3+.6*R())
      const tip=shift(s,angle,run,rise)
      if(!clearBranch(s,tip,run*.38))continue
      const kind=leafy?(i%3===0?LEAF:BROAD):NEEDLE
      const branchTint=light*(.89+.44*R()),curve=layer===0?run*.12:0
      if(isHighCanopyGap(s,tip)&&i%3!==2)continue
      m.spray(s,angle,run,run*(leafy?.83:.68),rise,kind,branchTint,curve)
      // Same vertices and UV mask, only a sparse subset (one or two
      // planes per bough) is sent to the depth-only pass.
      if((i===0&&layer<2)||(i===1&&layer===0&&k%2===0))
        casters.spray(s,angle,run,run*(leafy?.83:.68),rise,kind,branchTint,curve)
    }
  }
  for(let j=0;j<5;j++){
    const run=h*(.094+.053*R())
    const rise=(R()-.28)*run,tint=light*(.96+.29*R()),angle=az+j*2.39996,kind=leafy?BROAD:NEEDLE
    const pose=p[2]>31&&p[2]<111
      ?ravineCrownPose(crown,tip,j,5,run,run*.76,rise)
      :{anchor:crown,length:run,width:run*.76,rise}
    m.spray(pose.anchor,angle,pose.length,pose.width,pose.rise,kind,tint)
    if(j%2===0&&layer<2)casters.spray(pose.anchor,angle,pose.length,pose.width,pose.rise,kind,tint)
  }
  return {p,bend,fork,r,h,light,leafy,layer,crown,tip}

}

// Dense low skirts catch the eye across the bank where tall trees only
// show their trunks. These attach to the actual stem, not the terrain mesh.
function hangingSpray(m,p,bend,a,r,h,light,leafy,primary,nearShoots){
  const R=m.R,base=interpolate(p,bend,.78+.19*R()),run=h*(.14+.12*R())
  const end=shift(base,a+.17,run,.22+.24*R())
  if(!clearBranch(base,end,run*.42))return
  m.tube([base,interpolate(base,end,.46),end],[r*.19,r*.12,.011],LOG,4,light)
  const d=p[0]-path(p[2])
  let crafted=0
  // This foreground LOD is capped per tile; dense neighboring trees
  // keep the lightweight atlas rather than all paying for leaf meshes.
  if(primary&&leafy&&nearShoots.count<2&&evergreenDetailSite(p[2],d,a)){
    const seed=Math.trunc(1131*end[0]+7091*p[2]),size=.97+.37*r
    const env={path,floor,limit}
    crafted+=addEvergreenSprig(m,interpolate(base,end,.64),a-.30,size,light*1.08,seed,env)
    crafted+=addEvergreenSprig(m,interpolate(base,end,.86),a+.56,size*.88,light*.97,seed+419,env)
    if(crafted)nearShoots.count++
  }
  for(let j=0;j<5;j++){
    const at=interpolate(base,end,.35+j*.15),theta=a+(j%2?1:-1)*(.62+.53*R())
    const width=run*(.58+.45*R()),fall=width*(-.22+.4*R())
    if(clearBranch(at,shift(at,theta,width,fall),width*.43))
      {
        const shade=light*(.94+.42*R())
        if((crafted<13||j!==4)&&(crafted<24||j!==3)){
          const start=m.m
          // The low twig immediately behind the Tsuji direction post
          // used to extend a broadleaf fan across the lower lettering.
          // Keep a smaller attached shoot, leaving the same tree and
          // RNG stream (including all the surrounding foliage) intact.
          const signShoot=leafy&&at[2]>420.04&&at[2]<420.55&&
            abs(at[0]-(path(420)-1.86))<.85&&at[1]>floor(420)+.84&&
            at[1]<floor(420)+1.71&&sin(theta)<-.4
          const size=signShoot?width*.32:width
          m.spray(at,theta,size,size*.91,signShoot?fall*.32:fall,
            leafy?BROAD:NEEDLE,shade,size*.12)
          if(!leafy&&realNeedleSite(at,width,path,floor))
            nearShoots.needles.push({p:at,angle:theta,length:width,rise:fall,shade,start,end:m.m,
              seed:Math.trunc(at[0]*829+at[2]*9143),score:abs(abs(at[0]-path(at[2]))-3.9)+.37*abs(at[1]-floor(at[2])-1.4)})
        }
      }
  }
}

export function canopyTile(i,side,stems=[],compact=false){
  const z0=i*SPAN,trees=[],ravine=[],leaders=[]
  const casters=new Mesh(i*17+side,2500),nearShoots={count:0,needles:[]}
  if(z0+SPAN<=24||z0>=540)return null
  const m=new Mesh((i*128917)^(side>0?95071:53861),4200),R=random((i*721189)^(side>0?87501:35183))
  m.deferCanopy=[]
  for(let layer=0;layer<3;layer++){
    const count=[10,10,12][layer]
    for(let j=0;j<count;j++){
      const z=z0+SPAN*(j+.14+.7*R())/count
      const lean=sin(z*.28+side*1.6)*.58
      const slope=(z>=50&&z<92)?[5.98,4.08,4.34][layer]:0
      const d=side*([3.08,6.65,11.75][layer]+[2.68,3.96,6.5][layer]*R()+lean+slope)
      const r=[.13,.21,.2][layer]+R()*[.14,.25,.25][layer]
      const h=[4.15,6.8,8.3][layer]+[2.55,4.7,5.9][layer]*R(),x=path(z)+d
      if(!forestAllowed(d,z)||abs(d)-r*1.6<=limit(z)+1.7||steepRoot(x,z,r,groundY))continue
      if(stems.some(([sx,sz,sr])=>hypot(sx-x,sz-z)<(sr+r)*1.52+.30))continue
      if(trees.some(t=>hypot(t.x-x,t.z-z)<(t.r+r)*1.44+.43))continue
      const a=groundY(x,z)
      const y=min(a,groundY(x-r,z),groundY(x+r,z),groundY(x,z-r),groundY(x,z+r))-.08
      trees.push({x,y,z,r,layer})
      const geometry=tree(m,[x,y,z],r,h,layer,casters,nearShoots,compact)
      if(ravineSkirtSite(z,d,layer))ravine.push(geometry)
      if(layer>=1&&ravineLeaderSite(z,d,r,layer))leaders.push(geometry)
    }
  }
  if(trees.length<3)return null
  // Only crowded tiles simplify their deepest trunk and bough cross
  // sections. Leaf silhouettes, near trunks and the hard budget stay intact.
  if(m.m>6600*3&&!compact)return canopyTile(i,side,stems,true)
  // The visible high-detail cards have priority over decorative distant
  // leaders, but the same established triangle/shadow budget remains.
  // Process descending face offsets so unprocessed legacy ranges stay valid.
  let refinedCards=0
  for(const item of m.deferCanopy.sort((a,b)=>b.start-a.start)){
    const {start,end,mesh}=item,removed=end-start
    if(removed<3||m.m-removed+mesh.indices.length>6600*3)continue
    m.f.copyWithin(start,end,m.m);m.m-=removed
    m.append(mesh);refinedCards++
    nearShoots.needles=nearShoots.needles.filter(q=>q.end<=start||q.start>=end)
    for(const q of nearShoots.needles)if(q.start>=end){q.start-=removed;q.end-=removed}
  }
  for(const geometry of ravine){
    const part=ravineCrownSkirts(geometry,{path,limit,floor,groundY,random,Mesh})
    if(!part.mesh.indices.length||m.m+part.mesh.indices.length>6600*3||
       casters.m+part.shadow.indices.length>1500*3)continue
    m.append(part.mesh);casters.append(part.shadow)
  }
  // Preserve the established visible tile/shadow budget. Leaders use
  // only slots left after the prior foreground and ravine skirt passes.
  for(const {p,r,h,light,layer,crown,tip} of leaders){
    const leader=ravineCedarLeader({p,lower:crown,tip,r,h,light,layer},{Mesh,path,floor,limit,groundY,random})
    if(!leader.indices.length||m.m+leader.indices.length>6600*3)continue
    const sparse=[]
    for(let j=0;j<leader.indices.length;j+=3){
      const k=leader.vertices[leader.indices[j]*STRIDE+6]
      if((k===25||k===40)&&Math.floor(j/3)%4<2)sparse.push(...leader.indices.subarray(j,j+3))
    }
    if(casters.m+sparse.length>1500*3)continue
    m.append(leader)
    if(sparse.length)casters.append({vertices:leader.vertices,indices:new Uint32Array(sparse)})
  }
  // At most one branch-shaped packet, only where spare capacity
  // remains after the established side foliage. The original card is
  // removed only after validating every new needle's real terrain fit.
  for(const candidate of nearShoots.needles.sort((a,b)=>a.score-b.score)){
    const sprig=new Mesh(candidate.seed,440)
    const added=realNeedleSpray(sprig,candidate,{path,floor,limit,groundY})
    if(added<40||m.m-(candidate.end-candidate.start)+sprig.m>6600*3)continue
    m.f.copyWithin(candidate.start,candidate.end,m.m);m.m-=candidate.end-candidate.start
    m.append(sprig.pack());break
  }
  const mesh=m.pack(),lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity]
  for(let j=0;j<mesh.vertices.length;j+=STRIDE)for(let k=0;k<3;k++){
    const p=mesh.vertices[j+k]
    lo[k]=min(lo[k],p);hi[k]=max(hi[k],p)
  }
  // Bounds include a small allowance for wind deformation in the shader.
  const bounds=lo.map((a,k)=>(a+hi[k])*.5).concat(lo.map((a,k)=>(hi[k]-a)*.5+.38))
  return {...mesh,bounds,trees,refinedCards,shadow:casters.pack()}
}

// Conservative AABB-vs-camera planes, retaining edge foliage during pitch,
// yaw and mobile rotation. The camera cannot make an already visible tree pop.
export function canopyVisible(b,eye,F,R,U,lensX,lensY){
  const x=b[0]-eye[0],y=b[1]-eye[1],z=b[2]-eye[2]
  const inside=(a,c,d)=>a*x+c*y+d*z+abs(a)*b[3]+abs(c)*b[4]+abs(d)*b[5]>=0
  if(!inside(F[0],F[1],F[2]))return false
  for(const [dir,lens] of [[R,lensX],[U,lensY]])for(const s of [-1,1]){
    const k=s*lens
    if(!inside(F[0]+dir[0]*k,F[1]+dir[1]*k,F[2]+dir[2]*k))return false
  }
  return true
}
