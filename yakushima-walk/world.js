import {packWornLitter} from './worn-litter.js?v=20261224.2'
import {boardTopForFastener,packDeckFastener} from './deck-fastener.js?v=20261224.2'
import {groundBushCandidate,packGroundBush} from './ground-bush-shoot.js?v=20261224.3'
import {seatVisibleTrunk} from './fallen-trunk-seating.js?v=20261224.2'
import {trunkBarkUV,periodicBarkU} from './cylindrical-bark.js?v=20261224.2'
import {visibleDeadEnd,sealWoodEnd} from './wood-endgrain.js?v=20261224.2'
import {closePinnaSite,packClosePinna,closeStalkSite,closeStalkKnots} from './close-pinnae.js?v=20261224.2'
import {realFernCandidate,packRealFern} from './real-fern.js?v=20261224.2'
import {packEpiphyteFerns} from './epiphyte-fern.js?v=20261224.2'
import {sevenStoneWeight,shapeSevenStone,sevenStoneNormal} from './seven-tread-stones.js?v=20261224.2'
import {visibleCanopyTarget,anchorCanopyBranch,actualCedarCard} from './visible-canopy.js?v=20261224.2'
import {nearBranchOrigin,branchAxisAt} from './cedar-branch-joints.js?v=20261224.2'
import {packTreadGravel} from './tread-gravel.js?v=20261224.2'
import {nearMossBoulder,subdivideMossBoulder} from './moss-boulder-smoothing.js?v=20261224.2'
import {nearCardSite,actualCardBranches} from './near-branch-lamina.js?v=20261224.2'
import {climbMossMatSite,packClimbMossMat} from './climb-moss-mat.js?v=20261224.2'
import {packGroveLeafPockets} from './moss-floor-leaf-pockets.js?v=20261224.2'
import {seepRockAllowance,roundedRillBoulderWeight} from './moss-rill-rock.js?v=20261224.3'
import {seatFallenTwig,slopeMossSite} from './ground-twig-seat.js?v=20261224.2'
import {denseCrownSite,clusterUV} from './dense-crown-cluster.js?v=20261224.2'
import {needsRootSeat} from './steep-root-seat.js?v=20261224.2'
import {conformMossCushion} from './moss-cushion-contact.js?v=20261224.2'
import {cedarTrunkRefine,cedarTrunkSite} from './cedar-trunk-rounding.js?v=20261224.2'
import {hiryuWallPlates} from './hiryu-wall-plates.js?v=20261224.2'
import {hiryuWallPebble,seatWallPebble} from './hiryu-wall-contact.js?v=20261224.2'
import {soilStainedStone} from './moss-stone-palette.js?v=20261224.2'
import {cedarGrowthWarp} from './cedar-bark-fissures.js?v=20261224.2'
import {fordStepContour} from './ford-step-profile.js?v=20261224.2'
import {ravineDepthCanopy,ravineDepthSite,ravineCedarLeader,ravineLeaderSite,ravineCrownPose} from './ravine-depth-canopy.js?v=20261224.2'
import {refineRockRings} from './rock-contours.js?v=20261224.2'
import {mainCedarRavineBoughs,mainCedarSite} from './ravine-crown-skirts.js?v=20261224.2'
import {mossStoneWeight,seatMossStone,treadStonePose} from './moss-stone-seat.js?v=20261224.2'
import {closeTreeTips,packBranchTips} from './branch-tips.js?v=20261220.1'
import {roundFordHorizon} from './ford-horizon.js?v=20261219.3'
import {clearOfClimbTrunks,packClimbOutcrop} from './climb-outcrop.js?v=20261219.3'
import {packNurseShelves} from './nurse-shelves.js?v=20261219.3'
import {packTreadLeaf} from './moss-litter.js?v=20261224.2'
import {cliffSprig} from './cliff-sprigs.js?v=20261219.1'
import {summitChips,summitRemnants} from './summit-weathering.js?v=20261219.3'
import {mossFibrils} from './moss-fibrils.js?v=20261219.1'
import {packEntryBluffs} from './entry-bank-bluffs.js?v=20261219.2'
import {packEntryRaincourse} from './entry-raincourse.js?v=20261224.3'
import {packCreekGarden,packEntryBankPlants} from './entry-creek-garden.js?v=20261219.3'
import {arrivalGarden} from './arrival-garden.js?v=20261218.3'
import {ravineTerrace,steepRoot} from './ravine-profile.js?v=20261218.3'
import {dressFordBank} from './ford-bedrock.js?v=20261219.1'
import {treadRoots,compactCedarRib,finishedGroveRunner,groundGroveRunner} from './forest-tread.js?v=20261224.2'
import {carveSeep,seepDepth,mossSeep,seatRillRock} from './moss-seep.js?v=20261224.3'
import {stoneWalk,kusugawaSegment} from './kusugawa-stonework.js?v=20261219.1'

import {placeNamedTree,namedTreePlaque} from './named-trees.js?v=20261218.3'
import {scrambleRibs} from './scramble-ribs.js?v=20261219.3'
import {summitShoulder} from './taikoiwa-slab.js?v=20261219.2'
import {summitHeath} from './summit-heath.js?v=20261219.1'
import {rootedSaddle,saddleRestDressing} from './tsuji-ridge.js?v=20261224.4'
import {placeYakusugi} from './yakusugi-history.js?v=20261224.2'
import {hutGeometry} from './shiratani-hut.js?v=20261224.2'
import {catchment} from './hiryu-ridge.js?v=20261224.2'
// A seeded strip of forest at a time. Each mesh stores P.xyz, N.xyz,
// material, baked light, u, v; the GPU shades them in a single draw.
import {END, SCRAMBLE_START, SCRAMBLE_END, scramble, path, floor, limit, clamp, mix, band, smooth} from './trail.js?v=7'
import {paintAncientGrove} from './ancient-grove.js?v=20261224.2'
import {reservesFlora,packBeddedFlora,bedding} from './flora-fit.js?v=1'
import {isRoundHiryuWetStone,shapeHiryuCap} from './hiryu-stone-caps.js?v=20261219.2'
import {buildHiryu} from './cascade-sculpt.js?v=20261224.2'
import {packKuguriTimbers,protectsCedarFooting} from './kuguri-timber.js?v=20261224.2'
import {plank,approachZ,boardwalkAt} from './board-grain.js?v=20261224.2'
import {packRidgeCedarRoot} from './scramble-buttress.js?v=20261224.3'
import {packEntryEnd,packEntryRailCoupling,packEntryBeam,packEntryPost} from './entry-rail.js?v=20261219.3'
import {bridgeStation,approachRail} from './bridge-rig.js?v=20261224.2'
export const SPAN = 24, DETAIL_SPAN = 10, STRIDE = 10
const wetFace=kind=>kind===4||kind===24||kind===27||kind===75
// Submission order matters only for the partially transparent water layer.
export function packLayers(vertices,indices){
  let opaque=0
  for(let i=0;i<indices.length;i+=3)if(!wetFace(vertices[indices[i]*STRIDE+6]))opaque+=3
  if(opaque===indices.length)return {ordered:indices,opaque}
  const ordered=new Uint32Array(indices.length)
  let a=0,b=opaque
  for(let i=0;i<indices.length;i+=3){
    const j=indices[i],k=indices[i+1],l=indices[i+2]
    if(wetFace(vertices[j*STRIDE+6])){ordered[b++]=j;ordered[b++]=k;ordered[b++]=l}
    else {ordered[a++]=j;ordered[a++]=k;ordered[a++]=l}
  }
  return {ordered,opaque}
}
const {sin, cos, abs, pow, max, min, hypot, PI} = Math
const TAU = 2*PI
const SOIL=0, ROCK=1, BARK=2, WOOD=3, WATER=4, FERN=5, LEAF=6, CABLE=7,
  STEP=8, RIDGE=9, GRANITE=10, ROOF=11, WALL=12, BUSH=13, LOG=14, WINDOW=15, SIGN=16, LITTER=17,
  MOSS=18, FROND=19, PEBBLE=20, DRY_LEAF=21, FIXING=22, TALUS=23, FALL=24, NEEDLE=25, WET_STONE=26, FOAM=27, FIBRE=28, BOARD=29, BED=30, ROOT=31, SPLINTER=32, CROWN=33, ANBO=34, SCREE=35, LEDGE=36, SNAG=37, OLD_CEDAR=38, BROADLEAF=40, GRAVEL=52
const up=[0,1,0], across=[1,0,0]
export function random(seed) {
  return () => {
    seed = (Math.imul(1664525,seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
const unit = (x,y,z) => {
  const n=hypot(x,y,z)||1
  return [x/n,y/n,z/n]
}
const cross = (a,b) => unit(a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0])
const sub = (a,b) => [a[0]-b[0],a[1]-b[1],a[2]-b[2]]
const shift = ([x,y,z],dx,dy,dz) => [x+dx,y+dy,z+dz]
const ring = (p,a,r,h) => shift(p,r*cos(a),h,r*sin(a))

export class Mesh {
  constructor(seed,capacity=48000) {
    this.R=random(seed)
    this.v=new Float32Array(capacity*STRIDE)
    this.f=new Uint32Array(capacity*5)
    this.n=this.m=0
    this.planted=0
  }
  point([x,y,z], normal, kind, light, u=0, v=0) {
    let i=this.n*STRIDE
    if(i>=this.v.length){ let a=new Float32Array(i*2);a.set(this.v);this.v=a }
    const data=this.v
    data[i++]=x;data[i++]=y;data[i++]=z
    data[i++]=normal[0];data[i++]=normal[1];data[i++]=normal[2]
    data[i++]=kind;data[i++]=light;data[i++]=u;data[i]=v
    return this.n++
  }
  cell(a,b,c,d) {
    if(this.m+6>this.f.length){let f=new Uint32Array(this.f.length*2);f.set(this.f);this.f=f}
    const t=this.f
    t[this.m++]=a;t[this.m++]=b;t[this.m++]=d
    t[this.m++]=b;t[this.m++]=c;t[this.m++]=d
  }
  tri(a,b,c) {
    if(this.m+3>this.f.length){let f=new Uint32Array(this.f.length*2);f.set(this.f);this.f=f}
    this.f[this.m++]=a;this.f[this.m++]=b;this.f[this.m++]=c
  }
  rect(a,b,c,d,kind,l=1,U=1,V=1) {
    const N=cross(sub(b,a),sub(d,a)),i=this.n
    this.point(a,N,kind,l,0,0);this.point(b,N,kind,l,U,0)
    this.point(c,N,kind,l,U,V);this.point(d,N,kind,l,0,V)
    this.cell(i,i+1,i+2,i+3)
  }
  box([x,y,z],width,height,depth,kind,l=1,skew=0) {
    const a=[x-width/2,y-height/2,z-depth/2],b=shift(a,0,0,depth)
    const c=shift(b,width,skew,0),d=shift(a,width,skew,0)
    const [e,f,g,h]=[a,b,c,d].map(p=>shift(p,0,height,0))
    this.rect(e,f,g,h,kind,l,depth,width);this.rect(a,d,c,b,kind,.58*l,width,depth)
    this.rect(a,e,h,d,kind,.78*l,height,width);this.rect(b,c,g,f,kind,.82*l,width,height)
    this.rect(a,b,f,e,kind,.83*l,depth,height);this.rect(d,h,g,c,kind,.75*l,height,depth)
  }
  // Rings transported along a centreline, with a fluted base for old cedars.
  tube(points,radii,kind,sides=6,shade=1,colony=0,phase,rooted=false) {
    let axis,run=0
    const offset=phase??this.R()*11,cylindrical=kind===BARK&&trunkBarkUV(points,radii,sides,rooted,path),
      barkRadius=radii[2],wrap=kind===LOG||kind===ROOT||kind===CABLE||kind===SNAG||cylindrical
    if(kind===BARK&&rooted&&!colony&&cedarTrunkSite(points[0][2],abs(points[0][0]-path(points[0][2])),radii[0],sides,points.length)){
      const refined=cedarTrunkRefine(points,radii,sides,offset)
      points=refined.points;radii=refined.radii;sides=refined.sides
    }
    const aged=kind===OLD_CEDAR||kind===SNAG||kind===47
    const fluted=kind===BARK||kind===LOG||kind===ROOT||aged
    const period=max(1,Math.round(TAU*radii[0]*1.25)),ringSize=sides+(wrap?1:0)
    const woodAge=kind===BARK&&rooted&&radii[0]>.28&&
      abs(points[0][0]-path(points[0][2]))<10.4&&points[0][2]>24&&points[0][2]<425
    const samples=[]
    for(let k=0;k<points.length;k++){
      const end=points[min(k+1,points.length-1)],start=points[max(k-1,0)]
      const tangent=unit(...sub(end,start))
      if(!axis)axis=abs(tangent[1])>.88?across:up
      const B=cross(tangent,axis)
      axis=cross(B,tangent)
      if(k)run+=hypot(...sub(points[k],points[k-1]))
      const base=this.n
      for(let i=0;i<ringSize;i++){
        const j=i%sides,a=j*TAU/sides,ca=cos(a),sa=sin(a)
        const n=[0,1,2].map(j=>axis[j]*ca+B[j]*sa)
        const grad=(radii[max(0,k-1)]-radii[min(radii.length-1,k+1)])/Math.max(.24,hypot(...sub(end,start)))
        const surfaceNormal=unit(...n.map((v,j)=>v+tangent[j]*grad*.7))
        const groove=fluted?1+(aged?.19:.11)*sin(j*12.2+offset)*cos(j*5.3)+(aged?.22:.14)*cos(j*3.14)/(k+1):1
        // Older visible stems flare and subtly twist between their roots
        // and crowns. No radius change to the ground ring or tree tip.
        const r=radii[k]*groove*(woodAge?cedarGrowthWarp(j,k,points.length,offset):1)
        const p=shift(points[k],n[0]*r,n[1]*r,n[2]*r)
        if(rooted&&k===0)p[1]=min(p[1],groundY(p[0],p[2])-.24)
        this.point(p,surfaceNormal,kind,shade*groove*(k||!fluted||colony?1:.57),
          cylindrical?periodicBarkU(offset,i,sides,barkRadius):wrap?offset+period*i/sides:offset+ca*radii[0],run)
        if(colony&&i<sides&&n[1]>.24&&cos(j*1.91+k*.8+offset)>-.45)samples.push([p,surfaceNormal])
        if(k&&i<sides){
          const a=base+i,b=base+(wrap?i+1:(i+1)%sides)
          this.cell(a-ringSize,b-ringSize,b,a)
        }
      }
    }
    if(wrap&&visibleDeadEnd(kind,points,radii,path,groundY,wetBank)){
      const used=this.woodEndFaces||0,cost=sides*5
      if(used+cost<=850){
        sealWoodEnd(this,this.n-ringSize,sides,points,radii,shade,offset)
        this.woodEndFaces=used+cost
      }
    }
    if(colony){
      const r=random(Math.floor(offset*162726))
      for(const [p,n] of samples){
        const size=(.075+.155*r()**1.4)*colony
        this.tuft(shift(p,n[0]*.009,n[1]*.009,n[2]*.009),n,size,.67+.47*r(),Math.floor(r()*92829))
      }
    }
  }
  rock([x,y,z],rx,ry,rz,kind=ROCK,shade=1,detail=7,rim=0,seat='ground') {
    if(seat==='climb-outcrop')
      return packClimbOutcrop(this,x,z,rx,ry,rz,kind,shade,detail,rim,{groundY,path,limit})
    ;[x,y,z]=seatRillRock(x,y,z,rx,ry,rz,kind,seat,{path,limit,groundY})
    // The long creek runs past the trail-facing side of Hiryu's apron.
    // At this exact bend overlapping loose spheres formerly hid the entire
    // water cross-section. Keep a narrow meandering lane around them.
    const poolLane=zz=>{const r=stream(zz);return path(zz)+r.x+.455*(r.width+.5)}
    const poolBoulder=kind===ROCK&&seat!=='attached'&&z+rz>38.9&&z-rz<41.0&&
      abs(x-poolLane(z))<rx*1.35+.43&&y+ry>stream(z).h-.05
    const poolSide=x<poolLane(z)?-1:1
    const poolSmall=poolBoulder&&rx<.45&&abs(x-poolLane(z))<.66
    if(poolSmall)y=min(y,stream(z).h-ry*1.30-.075)
    else if(poolBoulder&&abs(x-poolLane(z))<.65){
      const prior=x;x=poolLane(z)+poolSide*.69
      y+=groundY(x,z)-groundY(prior,z)
    }
    // Pebbles sit on earth or on the actual riverbed, never on the water.
    // For exposed ledges and fording steps, preserve the crown and bury
    // the existing lower profile instead of lowering the walking surface.
    const bed=seat==='attached'||kind===FIXING||kind===CROWN?null:groundY(x,z)
    const buried=seat==='outcrop'||seat==='ford-step'?max(0,y-ry-bed+.065):0
    const bankFace=seat==='bankface',welded=seat==='arrival-face',fordFace=seat==='ford-face',bankRock=seat==='rockbank'||bankFace||welded||fordFace
    // A centre-only footing can hold the upslope corner but leave the
    // complete downhill silhouette detached. Use the rendered facets
    // where a dry, broad boulder straddles a steep triangle edge.
    const gradeSeat=seat==='ground'&&(kind===ROCK||kind===WET_STONE)&&rx>.39&&ry>.29&&
      abs(x-path(z))>limit(z)+rx*.56+.42&&
      bed-min(groundY(x-rx*.75,z),groundY(x+rx*.75,z),
        groundY(x,z-rz*.72),groundY(x,z+rz*.72))>.23+ry*.29
    // A loose stone over a steep dry triangle edge must read as part
    // of the bank. The earlier large-rock-only rule missed small spalls
    // (including two metre-scale downhill gaps at the bridge and ford).
    const steepSpall=seat==='ground'&&(kind===ROCK||kind===PEBBLE||kind===GRAVEL)&&rx>.085&&rx<.75&&ry<.82&&
      abs(x-path(z))>limit(z)+rx+.12&&!wetBank(x-path(z),z,.12)&&
      max(groundY(x-rx*.9,z),groundY(x+rx*.9,z),groundY(x,z-rz*.9),groundY(x,z+rz*.9))-
      min(groundY(x-rx*.9,z),groundY(x+rx*.9,z),groundY(x,z-rz*.9),groundY(x,z+rz*.9))>
        (.24+rx*.35)
    // The toe-facing bank contains small granite spalls well above
    // the stream. A spherical underside on the steep downhill face
    // looks suspended despite a buried uphill centre. Seat all of
    // that rim directly into the rendered bank, not the water.
    const smallHiryuFace=seat==='ground'&&kind===ROCK&&rx>.19&&rx<.66&&
      z>35&&z<50&&x-path(z)<-3.3&&bed>stream(z).h+1.12&&
      bed-min(groundY(x-rx*.75,z),groundY(x+rx*.75,z),groundY(x,z-rz*.72),groundY(x,z+rz*.72))>max(.25,rx*.48)
    if(bed!==null&&seat!=='outcrop'&&seat!=='ford-step')y=min(y,bed+ry*.72-.026)
    const seed=this.R()*8,rough=kind===STEP?.14:.21
    const a0=this.R()*.72-.36
    const levels=detail>=10?7:detail>=7?5:3
    // The stones along this narrow glade should meet soil at the edge,
    // rather than end in hard, dark wedges cutting into the path.
    const softened=kind===ROCK&&(seat==='ground'||seat==='rockbank')
      ?mossStoneWeight(x-path(z),z,rx):0
    const sevenStep=kind===STEP&&seat==='ground'&&sevenStoneWeight(z,rx)>.001&&!wetBank(x-path(z),z,.25)
    const stained=(kind===ROCK||kind===GRAVEL||kind===PEBBLE)&&seat==='ground'&&rim<.48&&
      rx>.037&&rx<.61&&z>270&&z<318&&abs(x-path(z))<4.2&&!wetBank(x-path(z),z,.30)
    const etched=[],rockStart=this.n,rockFirst=this.m
    for(let k=0;k<=levels;k++){
      const angle=(k/levels-.5)*PI
      const f=sin(angle),width=pow(max(cos(angle),0),.65),base=this.n
      for(let i=0;i<detail;i++){
        const a=TAU*i/detail+a0,dx=cos(a),dz=sin(a)
        const t=width*(1+rough*(.6*sin(3*a+seed)+.5*cos(5*a-seed)+this.R()-.5))
        const j=t*(this.R()-.5)*rough
        const vertical=Math.sign(f)*pow(abs(f),.69)+j
        const top=kind===STEP?Math.max(0,vertical-.56)*.6:0
        const p=[x+rx*t*dx,y+ry*(vertical-top+.13*cos(seed)*t*dx)-buried*max(0,-f)**1.45,
          z+rz*t*dz+rx*t*dx*a0]
        if(poolBoulder&&!poolSmall&&poolSide*(p[0]-x)<0){
          // Compress just the creek-facing hemisphere, preserving the
          // opposite weathered silhouette and the grounded foot.
          const available=max(.065,poolSide*(x-poolLane(p[2]))-.44)
          p[0]=x+(p[0]-x)*min(1,available/(rx*1.38))
        }
        if(seat==='ford-step'){
          const contour=fordStepContour(...p,{x,y,z,rx,ry,rz,f,t,a,seed})
          p[0]=contour[0];p[1]=contour[1];p[2]=contour[2]
        }
        if(bankRock){
          // Angular weathered outcrop, not a nearly spherical pebble.
          // Extend the lower shoulder into the exact heightfield at its
          // own X/Z location, not merely the centre beneath the rock.
          const facet=(.065*cos(3*a+.49*seed)+.11*sin(5*a-.66*seed))*t
          p[0]+=facet*rx*dx
          p[2]+=facet*rz*dz
          p[1]+=.086*ry*t*sin(a*2+seed)
          const g=groundY(p[0],p[2])
          if(f<-.10)p[1]=min(p[1],g-.088)
          else if(f<.20)p[1]=min(p[1],g+.08+.48*ry*smooth(-.11,.20,f))
          // The opposite waterfall wall is unusually steep. A rounded
          // rock touching only its hidden corner appears to hang there.
          // Weld its visible face into the bank and cap the exposed crown.
          if(bankFace&&f>=-.10)p[1]=min(p[1],g+.39+.25*ry*smooth(.01,.81,f))
          // The entrance bedrock should read as continuous, with shallow
          // spalls instead of dark five-sided stones stuck to the face.
          if(fordFace){
            // On the very steep reversal of the ford, the base of a loose
            // boulder visually detaches even when its uphill corner touches.
            // Leave a stepped, asymmetric in-place crown rather than a
            // spherical underside. Shallow pebbles are treated too.
            const ledge=smooth(-.18,.46,f)*(.63+.37*cos(2*a+seed)**2)
            p[1]=min(p[1],g-.125+(.20+.59*ry)*ledge)
          }
          if(welded){
            const crest=smooth(-.012,.71,f)
            const width=(.77+.23*cos(3*a+.52*seed))*crest
            p[1]=min(p[1],g-.136+(.278+.23*ry)*width)
          }
        }
        if(smallHiryuFace){
          const g=groundY(p[0],p[2])
          if(f<.10)p[1]=min(p[1],g-.063)
          else p[1]=min(p[1],g+.19+.54*ry*smooth(.10,.83,f))
        }
        if(gradeSeat){
          const g=groundY(p[0],p[2])
          if(f<-.092)p[1]=min(p[1],g-.115)
          else if(f<.46){
            const q=smooth(-.091,.46,f)
            p[1]=mix(min(p[1],g+.073+ry*.23*q),p[1],q*q)
          }
          const uplift=max(0,bed-g-.38);
          if(uplift>.05)p[1]=min(p[1],g+.32+ry*(.38+.24*max(.0,f)))
        }
        if(steepSpall){
          const g=groundY(p[0],p[2])
          const crown=smooth(-.05,.86,f)*(.80+.20*sin(a*3+.66*seed)**2)
          p[1]=min(p[1],g-.052+(.18+.49*ry)*crown)
        }
        if(softened>.001){
          const q=seatMossStone(p,[x,y,z],f,ry,softened,groundY)
          p[0]=q[0];p[1]=q[1];p[2]=q[2]
        }
        if(sevenStep){
          const q=shapeSevenStone(p,{x,y,z,rx,ry,rz,f,a,seed},groundY,path,floor)
          p[0]=q[0];p[1]=q[1];p[2]=q[2]
        }
        let n=unit((width*dx+j)/rx,(f+j)/ry,(width*dz-j)/rz)
        if(steepSpall){
          const g=unit(groundY(p[0]-.045,p[2])-groundY(p[0]+.045,p[2]),.09,
            groundY(p[0],p[2]-.045)-groundY(p[0],p[2]+.045))
          const a=.55-.21*smooth(.18,.9,f)
          n=unit(mix(n[0],g[0],a),mix(n[1],g[1],a),mix(n[2],g[2],a))
        }
        if(sevenStep)n=sevenStoneNormal(n,seed,z,rx)
        this.point(p,n,kind,shade*(.70+.3*f)*(stained?soilStainedStone(seed,f):1),seed,f)
        if(rim&&f>.24&&f<.99&&sin(a*3.7+k/2+seed)>-.38)etched.push([p,n])
        if(k){const p=base+i,q=base+(i+1)%detail;this.cell(p-detail,q-detail,q,p)}
      }
    }
    // Limit geometry work to eye-level dry route stones; river, grade
    // seats, route steps and every named outcrop keep the original mesh.
    if(seat==='ground'&&!rim&&detail<=8&&z>17&&z<425&&
        abs(x-path(z))<(z<150?3.78:3.22)&&!wetBank(x-path(z),z,.30)&&
        ((kind===ROCK&&rx>.28&&rx<1.42)||(kind===STEP&&rx<.19&&ry<.15))){
      refineRockRings(this,rockStart,rockFirst,levels,detail,rx,ry,rz,groundY)
    }
    if(kind===ROCK&&nearMossBoulder(z,x-path(z),rx,detail,rim,seat,wetBank(x-path(z),z,.43))){
      const cost=levels*detail*6,used=this.mossBoulderTriangles||0
      if(used+cost<=4600){
        subdivideMossBoulder(this,rockStart,rockFirst,levels,detail,rx,ry,rz,groundY)
        this.mossBoulderTriangles=used+cost
      }
    }
    if(kind===WET_STONE&&seepRockAllowance(z,x-path(z),rx,detail,seat,rim)){
      refineRockRings(this,rockStart,rockFirst,levels,detail,rx,ry,rz,groundY,
        (xx,y,zz)=>roundedRillBoulderWeight(zz,y))
    }
    if(etched.length){
      const R=random(Math.floor(seed*723131)^Math.round(x*19837)^Math.round(z*1071))
      for(let i=0;i<etched.length;i++){
        if(R()>.76)continue
        const [at,n]=etched[i]
        if(kind===STEP&&abs(at[0]-path(at[2]))<.61)continue
        const size=(.034+R()*.105)*rim*(kind===STEP?.62:1)
        this.tuft(shift(at,n[0]*.005,n[1]*.005,n[2]*.005),n,size,shade*.88,Math.floor(R()*12342117),kind===ROCK||kind===WET_STONE||kind===STEP||kind===GRANITE)
      }
    }
    return y
  }
  tuft(p,n,scale,shade,seed,stony=false){
    mossFibrils(this,p,n,scale,shade,random(seed),stony)
  }
  // Extra transverse curvature near the trail breaks the sheet-flat
  // silhouette at the angle where a walker sees the understory from below.
  spray(p,angle,length,width,rise,kind,shade,bend=0) {
    if((this.groundBushCount||0)<3&&groundBushCandidate(p,angle,length,width,kind,path,floor)){
      const h=p[1]-groundY(p[0],p[2]),seat=h>.066?this.solidAt(p,0):p[1]
      if(Number.isFinite(seat)&&Math.abs(p[1]-seat)<.11){
        const temp=new Mesh(241226,240)
        const leaves=packGroundBush(temp,p,angle,length,width,rise,shade,bend,{path,floor,limit,groundY})
        if(leaves>=9&&temp.m/3<=950){
          this.append(temp.pack());this.groundBushCount=(this.groundBushCount||0)+1;return
        }
      }
    }
    if((this.realFernCount||0)<8&&realFernCandidate(p,angle,length,width,kind,path,floor,limit)){
      const temp=new Mesh(241224,600)
      const count=packRealFern(temp,p,angle,length,width,rise,shade,bend,{path,limit,groundY,floor})
      if(count>=26&&temp.m/3<1700){
        this.append(temp.pack());this.realFernCount=(this.realFernCount||0)+1;return
      }
    }
    const visibleTarget=(this.visibleCanopyCount||0)<9?visibleCanopyTarget(p,angle,length,kind,path,floor):null
    let deferred=null
    if(visibleTarget){
      const visibleTier=visibleTarget[6]??2
      const temp=new Mesh(728131,800),env={path,floor,limit,groundY}
      const needles=kind===NEEDLE
      const count=needles?actualCedarCard(temp,p,angle,length,width,rise,shade,bend,env,visibleTier===1):
        actualCardBranches(temp,p,angle,length,width,rise,shade,bend,env,visibleTier===1)
      if(count>=(needles?100:34)&&
        anchorCanopyBranch(temp,p,visibleTarget[7],length,shade,env)&&temp.m/3<=(needles?2710:2600)){
        this.visibleCanopyCount=(this.visibleCanopyCount||0)+1
        if(this.deferCanopy){
          // A supplementary side tile has a hard total mesh budget.
          // Keep its ordinary card until the complete base is built,
          // then replace only the measured cards that can actually fit.
          deferred={mesh:temp.pack(),start:this.m,target:visibleTarget};this.deferCanopy.push(deferred)
        }else {this.append(temp.pack());return}
      }
    }
    if(!deferred&&(kind===LEAF||kind===BROADLEAF)&&this.nativeCardCount!==3&&nearCardSite(p,angle,length,kind,path,floor)){
      const temp=new Mesh(72209,500)
      const leaves=actualCardBranches(temp,p,angle,length,width,rise,shade,bend,{path,floor,limit})
      if(leaves>=34&&temp.m/3<=2600){
        this.append(temp.pack());this.nativeCardCount=(this.nativeCardCount||0)+1;return
      }
    }
    const x=cos(angle),z=sin(angle),segments=bend?3:2
    const phase=p[0]*3.5+p[1]*1.55+angle*5.7
    const tilt=.36*sin(phase)
    const dense=(kind===BROADLEAF||kind===NEEDLE||kind===LEAF)&&denseCrownSite(p,length,phase,path,floor)
    const d=abs(p[0]-path(p[2]))
    const treeFan=(kind===LEAF||kind===NEEDLE)&&p[2]>7&&p[2]<431&&d<7.2&&p[1]>floor(p[2])+2.9
    const landmark=(p[2]>151&&p[2]<169)||(p[2]>236&&p[2]<251)
    const sideBroad=kind===BROADLEAF&&p[2]>343&&p[2]<374&&
      d>2.9&&d<5.6&&p[1]>floor(p[2])+1.60&&length>1.31
    const lowNeedle=kind===NEEDLE&&p[2]>339&&p[2]<401&&d>2.15&&d<7.7&&
      p[1]>floor(p[2])+.64&&p[1]<floor(p[2])+3.12&&length>.68&&length<1.88&&
      (p[2]<359||p[2]>372||p[0]-path(p[2])<0||d>5.5)&&sin(phase*.71)>-.10
    const nearFern=kind===FERN&&d<3.18&&d>1.42&&p[2]>17&&p[2]<425&&
      length>.64&&p[1]<floor(p[2])+1.85
    // Only a fraction of the upper side-facing foliage receives a
    // pronounced three-dimensional folded ridge. Keep neighboring
    // sprays light; their overlaps fill the new curved silhouette.
    const ravineFold=(kind===NEEDLE||kind===BROADLEAF)&&p[2]>34&&p[2]<106&&d>8.4&&d<19.4&&
      p[1]>floor(p[2])+5.5&&length>1.35&&sin(phase*.71)>.57
    const rounded=nearFern||sideBroad||ravineFold||lowNeedle||((treeFan||kind===BROADLEAF)&&landmark&&d<5.9&&
      p[1]>floor(p[2])+2.9&&length>1.47&&sin(phase*.71)>-.12)
    // Ravine foliage was previously flat-lit even though its card edges
    // were tilted. A modest 3D droop and roll gives the existing foliage
    // planes depth while retaining the exact number of triangles.
    const ravineFan=(kind===NEEDLE||kind===BROADLEAF||kind===LEAF)&&p[2]>28&&p[2]<110&&d>7.2&&d<27.4&&
      p[1]>floor(p[2])+3.2&&length>1.1
    const close=rounded||treeFan||ravineFan
    const drape=dense?length*(.078+.051*cos(phase*.56)):nearFern?length*.024:close?length*(.043+.037*cos(phase*.56)):0
    const roll=dense?.61*sin(phase*.89+.71):close?(ravineFan?.43:lowNeedle?.41:.23)*sin(phase*.89+.71):0
    const camber=ravineFold?width*(.145+.038*cos(phase*1.03+.28)):
      lowNeedle?width*(.103+.044*cos(phase*1.03+.28)):
      nearFern?width*(.055+.027*cos(phase*1.03+.28)):rounded?width*(.044+.031*cos(phase*1.03+.28)):0
    // Reverse a portion of the asymmetric plant imprints while keeping
    // their central twig attached and their world-space normals fixed.
    const facing=(kind===LEAF||kind===NEEDLE||kind===BROADLEAF)&&p[2]>24&&p[2]<432&&d<10&&
      cos(phase*.473+p[2]*.098)>.03?-1:1
    const pairing=rounded?[-1,0,1]:[-1,1]
    for(let k=0;k<=segments;k++){
      const f=k/segments,sh=sin(f*PI),ch=cos(f*PI),twist=tilt+roll*f+(dense?.24*sh*sin(phase*1.37):0)
      const mid=shift(p,x*length*f,rise*f+(bend-drape)*sh,z*length*f)
      const slope=rise+(bend-drape)*PI*ch
      const i=this.n
      const normal=rounded?null:(close||dense)?unit(twist*z*length-x*slope,length,-twist*x*length-z*slope):
        unit(-x*slope,length,-z*slope)
      const widthAt=width*.5*(.24+.76*sin(f*2.98+.13))*(dense?.91+.11*sh*cos(phase+f*8.8):1.)
      for(let s of pairing){
        const size=close?1.+.14*s*sh*sin(phase+.77):1.
        const r=s*widthAt*size
        const lifted=s===0?camber*sh:0
        let n=normal
        if(rounded){
          const a=twist-s*2*camber*sh/Math.max(.09,widthAt*size),d=slope+(s===0?camber*PI*ch:0)
          n=unit(a*z*length-x*d,length,-a*x*length-z*d)
        }
        const ink=close?1+.15*sh*sin(phase*.43+s*.8):1.
        this.point(shift(mid,-z*r,twist*r+lifted,x*r),n,kind,shade*(.7+f*.3)*ink,clusterUV((s*facing+1)*.5,dense),f)
      }
      if(k)for(let j=0;j+1<pairing.length;j++){const d=i+j,n=pairing.length;this.cell(d-n,d-n+1,d+1,d)}
    }
    if(deferred)deferred.end=this.m
  }
  solidAt([x,y,z],start){
    let top=-Infinity
    for(let i=start;i<this.m;i+=3){
      const a=this.f[i]*STRIDE,b=this.f[i+1]*STRIDE,c=this.f[i+2]*STRIDE,v=this.v
      const k=v[a+6]
      if(k!==ROCK&&k!==WET_STONE&&k!==MOSS&&k!==ROOT&&k!==LOG&&k!==45)continue
      const ax=v[a],az=v[a+2],ux=v[b]-ax,uz=v[b+2]-az,vx=v[c]-ax,vz=v[c+2]-az
      const det=ux*vz-uz*vx
      if(abs(det)<.000005)continue
      const s=((x-ax)*vz-(z-az)*vx)/det,t=(ux*(z-az)-uz*(x-ax))/det
      if(s>=0&&t>=0&&s+t<=1){
        const hit=v[a+1]+s*(v[b+1]-v[a+1])+t*(v[c+1]-v[a+1])
        if(hit<y+.19)top=max(top,hit)
      }
    }
    return Number.isFinite(top)?top:null
  }
  append({vertices,indices}){
    const head=this.n,vert=this.n*STRIDE
    if(vert+vertices.length>this.v.length){
      const v=new Float32Array(Math.max(this.v.length*2,vert+vertices.length))
      v.set(this.v.subarray(0,vert));this.v=v
    }
    if(this.m+indices.length>this.f.length){
      const f=new Uint32Array(Math.max(this.f.length*2,this.m+indices.length))
      f.set(this.f.subarray(0,this.m));this.f=f
    }
    this.v.set(vertices,vert)
    this.n+=vertices.length/STRIDE
    for(const v of indices)this.f[this.m++]=head+v
  }
  pack(){
    return {vertices:this.v.slice(0,this.n*STRIDE),indices:this.f.slice(0,this.m)}
  }
}

const fordZ=134.1
function ford(d){
  const z=fordZ+1.34*sin(.206*d)+.133*d+.30*sin(d*.73)
  const width=1.56+.38*sin(d*.26+.41)+.10*cos(d*1.14)
  const h=floor(fordZ)-.605-.056*d+.022*sin(d*.38)
  return {z,width,h}
}
export function wetBank(d,z,pad=0){
  if(z>262&&z<295&&seepDepth(d,z)>.42-.19*pad)return true
  if(z>117&&z<152){
    const f=ford(d)
    if(abs(z-f.z)<f.width+pad)return true
  }
  if(z<123){
    const f=stream(z)
    return f.extent>.38&&abs(d-f.x)<f.width+pad
  }
  return false
}
function bedWetness(d,z){
  let amount=.82*seepDepth(d,z)
  if(z<129){
    const f=stream(z),edge=abs(d-f.x)
    amount=f.extent*(1-smooth(f.width-.46,f.width+.71,edge))
  }
  if(z>117&&z<152){
    const f=ford(d)
    amount=max(amount,1-smooth(f.width-.33,f.width+.64,abs(z-f.z)))
  }
  return amount
}
// The creek changes banks under the suspension bridge.
function stream(z) {
  const crossing=smooth(48,94,z)
  const x=mix(-4.75,5.9,crossing)+.75*sin(z*.17-1)
  const gap=band(47,66,78,98,z)
  const width=3.04+gap*5.2+.32*sin(z*.225)
  const h=floor(z)-1.08-gap*3.5-.23*sin(z*.36)+.07*sin(z*1.6)
  const extent=1-smooth(110,133,z)
  return {x,width,h,extent,gap}
}
function surface(d,z) {
  const D=abs(d),h=floor(z)
  const valley = d>0?.83:.55
  const hill=.47*sin(z*.31+d*.77)+.21*sin(z*1.1-d*.63)+.14*cos(d*2.6+z*1.4)
  const bank=smooth(.95,3.2,D)*(hill+.35+valley*min(1,max(0,D-2)*.12)*D*(.5+.36*sin(z*.147+d*.08)))
  const flat=band(208,215,234,241,z)*smooth(0,1,d)+band(396,410,424,432,z)
  const trail=.048*sin(d*4.9+z*2.71)+.033*cos(d*11-z*3.9)-.02
  let y=h+trail+bank*(1-clamp(flat,0,1))
  if(z>SCRAMBLE_START&&z<SCRAMBLE_END){
    const edge=smooth(.39,1.79,D),climb=scramble(z)
    const hollow=.12*sin(d*4.4+.27*z)*sin(z*.97-.61*d)
    const rill=(.047*sin(z*3.3+d*4.8)+.032*cos(z*1.73-d*9.4))*(1-edge)
    const bankRise=(d>0?.47:-.29)*edge*min(D,4.22)
    y+=climb*(hollow*edge+rill+bankRise*(.54+.46*sin(z*.172+d*.36)))
  }
  if(z<135){
    const r=stream(z)
    const gorge=1-smooth(r.width-.3,r.width+2.2,abs(d-r.x))
    const chasm=max(gorge*smooth(1,1.95,D),band(55,61,83,89,z)*.93)
    y=mix(y,r.h-.65+hill*.48,r.extent*chasm)
    if(z>82&&z<109&&d>7.4)y=ravineTerrace(y,d,z,r)
    y-=.43*band(-8,-5,15,18,z)*(1-smooth(1,1.8,D))
  }
  if(z>36.4&&z<69.6) y=catchment(path(z)+d,d,z,y,stream(36.12).h-.36)
  if(z>117&&z<151){
    const cut=ford(d)
    const distance=abs(z-cut.z)
    const ledge=band(2.15,4.15,15.2,19.6,d)
    const shelf=.37*sin(d*.81)+.18*cos(d*2.12)
    const shore=cut.width+1.32+ledge*(.58+shelf)
    const inWater=1-smooth(cut.width*.68,shore,distance)
    let riverbed=cut.h-.47+.12*sin(d*2.1+z*.92)+.1*hill
    riverbed+=ledge*(.35*smooth(cut.width*.71,cut.width+.43,distance)
      +.40*smooth(cut.width+.34,shore,distance)+.1*shelf)
    y=mix(y,min(y,riverbed),inWater)
  }
  const clearing=band(271,288,311,325,z)*band(1.28,2.4,7.2,10.1,-d)
  y=mix(y,h+.17*hill-.38,clearing*.81)
  y=carveSeep(y,d,z)
  // Last rise is bare granite falling away into a deep valley.
  const edge=smooth(535,548,z)
  // Keep soil beneath the sculpted face of the exposed granite.
  const brink=1.05-(d*d*.104)+.18*cos(d*1.5)
  const drop=max(0,z-END-brink)
  y=mix(y,h-.27-.15*D*.17+.09*hill-min(75,drop*2.52+max(0,D-3)*1.42),edge)
  const shoulder=band(544,553,566,579,z)*band(3.55,7.9,17,25,-d)
  const top=h-3.1-(z-END)*.15-max(0,-d-9)*.44+.49*hill
  y=mix(y,max(y,top),shoulder*.96)
  return roundFordHorizon(y,d,z,h)
}
const groundOffsets=[0,.48,.95,1.32,1.7,2.1,2.6,3.2,3.8,4.4,5.1,5.8,6.6,7.4,8.3,9.4,10.7,12.4,14.4,17,20,24,29,36,45]
const terrainOffsets=groundOffsets.slice(1).reverse().map(d=>-d).concat(groundOffsets)
const groundRows=base=>base===120?72:48
// Sample the triangles seen by the walker. Sampling the continuous noise
// alone disagrees with a coarse hillside, especially along the river cut.
export function groundY(x,z){
  const base=Math.floor(z/SPAN)*SPAN,step=SPAN/groundRows(base)
  const za=base+Math.floor((z-base)/step)*step,zb=za+step,t=(z-za)/step
  const ca=path(za),cb=path(zb),d=x-mix(ca,cb,t),a=terrainOffsets
  if(d<=a[0]||d>=a.at(-1))return surface(x-path(z),z)
  let l=0,h=a.length-1
  while(h-l>1){const k=(l+h)>>1;if(d<a[k])h=k;else l=k}
  const q=(d-a[l])/(a[h]-a[l]),b=surface(a[h],za),e=surface(a[l],zb)
  return q+t<=1?surface(a[l],za)*(1-q-t)+b*q+e*t:b*(1-t)+e*(1-q)+surface(a[h],zb)*(q+t-1)
}
function onGround([x,y,z],offset=0){
  return [x,groundY(x,z)+offset,z]
}
function terrain(m,base) {
  const x=terrainOffsets,rows=groundRows(base)
  for(let row=0;row<=rows;row++){
    const z=base+(SPAN/rows)*row,center=path(z),slope=(path(z+.1)-path(z-.1))*5
    for(let col=0;col<x.length;col++){
      const d=x[col],y=surface(d,z)
      const nx=surface(d-.12,z)-surface(d+.12,z)
      const nz=surface(d,z-.12)-surface(d,z+.12)-nx*slope
      const n=unit(nx,.24,nz)
      const i=m.point([center+d,y,z],n,SOIL,.92,d,bedWetness(d,z))
      if(row&&col)m.cell(i-x.length-1,i-x.length,i,i-1)
    }
  }
  if(base>128)return
  for(let row=0;row<=72;row++){
    const z=base+row/3,r=stream(z),width=r.width+.5
    for(let col=0;col<=20;col++){
      const d=width*(col/10-1),foam=.04*sin(d*3.1+z*4.35)+.03*cos(z*3-d*6)
      const i=m.point([path(z)+r.x+d,r.h+foam-(1-r.extent)*5,z],up,WATER,1,d/width,z)
      if(row&&col)m.cell(i-22,i-21,i,i-1)
    }
  }
}

function wake(m,point,stone,phase,direction,sample){
  const R=random(phase),count=7,r=stone
  for(const side of [-1,1]){
    const a=.79+.24*R(),taper=1.7+.65*R()
    for(let i=0;i<=count;i++){
      const t=i/count,l=r*(.22+2.7*t)
      const spread=side*r*(a+.48*t-.21*sin(t*PI))
      const px=point[0]+direction[0]*l-direction[1]*spread
      const pz=point[2]+direction[1]*l+direction[0]*spread
      const w=(.009+r*.105)*sin(t*PI)**.74*(1.-.45*t**taper)
      const head=m.n
      for(const u of [-1,1]){
        const x=px+direction[1]*w*u,z=pz-direction[0]*w*u
        const y=sample(x,z)+.016+t*.009
        m.point([x,y,z],up,FOAM,.71+t*.28,u,t)
      }
      if(i)m.cell(head-2,head-1,head+1,head)
    }
  }
}
// A handful of irregular overlapping shelves replace the huge single face
// formed by the ford cut. Every bottom ring is below the actual soil.
function bankLedge(m,d,z,rx,rz,h,seed){
  const randomShape=random(seed),turn=.34+(randomShape()-.5)*.58,sides=17
  const y=surface(d,z),p=[path(z)+d,y,z],f=ford(d)
  const profile=[[.91,-.75],[1.09,-.44],[1.015,-.14],[.88,.073],[.66,.255],[.33,.304],[.01,.326]]
  const angles=Array.from({length:sides},(_,i)=>i*TAU/sides+(randomShape()-.5)*.096)
  const lobes=angles.map(a=>.88+.17*randomShape()+.12*sin(a*3.0+turn)+.057*cos(5*a))
  const points=[]
  for(let k=0;k<profile.length;k++){
    const [w,base]=profile[k],row=[]
    for(let j=0;j<sides;j++){
      const a=angles[j],c=cos(a),s=sin(a),scale=lobes[j]*w
      const x=p[0]+(rx*c-rz*s*turn)*scale,zz=z+(rz*s+rx*c*turn*.63)*scale
      const dd=x-path(zz),ground=surface(dd,zz)
      const fracture=cos(a*4.0+k*.66+turn)*.061+sin(a*7.2-k*.42)*.056
      const fall=.24*s+.13*c
      const yy=k===0?min(groundY(x,zz)-.35,y-.69*h):
        mix(y,ground,.60+max(0,.26-.075*k))+h*(base-.13*fall+fracture)
      row.push([x,yy,zz])
    }
    points.push(row)
  }
  for(let k=0;k<profile.length;k++){
    const row=points[k],start=m.n
    for(let j=0;j<sides;j++){
      const next=(j+1)%sides,before=(j+sides-1)%sides
      const axis=sub(points[min(profile.length-1,k+1)][j],points[max(0,k-1)][j])
      const n=cross(axis,sub(row[next],row[before]))
      const q=row[j],a=angles[j]
      m.point(q,[n[0],max(-.37,n[1]),n[2]],LEDGE,.79+.13*sin(a*3.81+turn)+.021*k,
        a/TAU,clamp((q[1]-f.h)*.32,0,1))
      if(k)m.cell(start+j-sides,start+next-sides,start+next,start+j)
    }
  }
  // Any raised moss starts directly on an exposed vertex. Sampling a
  // separate ground height here would leave disks floating above steep faces.
  for(let k=3;k<profile.length-1;k++){
    for(let j=0;j<sides;j++){
      const at=points[k][j]
      if(randomShape()>.37||sin(j*.9+k*.49)<-.16||
         at[1]<surface(at[0]-path(at[2]),at[2])-.045)continue
      const axis=sub(points[k+1][j],points[k-1][j])
      const edge=sub(points[k][(j+1)%sides],points[k][(j+sides-1)%sides])
      const n=cross(axis,edge)
      if(n[1]>.42)m.tuft(shift(at,n[0]*.013,n[1]*.013,n[2]*.013),n,
        .11+.14*randomShape(),.63+.36*randomShape(),Math.floor(randomShape()*98742))
    }
  }
}
// Plant epiphytes onto the triangles of their host, not at a fixed height
// beside it. Only the five illustrated stream boulders need this brief cast.
export function rockTopAt(m,first,last,x,z){
  let y=-Infinity
  for(let j=first;j<last;j+=3){
    const a=m.f[j]*STRIDE,b=m.f[j+1]*STRIDE,c=m.f[j+2]*STRIDE,v=m.v
    const ux=v[b]-v[a],uz=v[b+2]-v[a+2],vx=v[c]-v[a],vz=v[c+2]-v[a+2]
    const det=ux*vz-uz*vx
    if(abs(det)<1e-10)continue
    const px=x-v[a],pz=z-v[a+2],s=(px*vz-pz*vx)/det,t=(ux*pz-uz*px)/det
    if(s>=0&&t>=0&&s+t<=1)y=max(y,v[a+1]+s*(v[b+1]-v[a+1])+t*(v[c+1]-v[a+1]))
  }
  return y
}
// Local spatial index keeps exact triangle contacts cheap when the ford
// enters the visible window. A supported pebble has the same placement in
// the mobile and desktop terrain; the index only narrows the candidates.
function bedSamples(m,from,to,allows,low=131,high=139){
  const buckets=new Map(),V=m.v,F=m.f
  const key=(x,z)=>z*128+x
  for(let j=from;j<to;j+=3){
    const a=F[j]*STRIDE,b=F[j+1]*STRIDE,c=F[j+2]*STRIDE
    if(!allows(V[a+6]))continue
    const x0=Math.floor(min(V[a],V[b],V[c])),x1=Math.floor(max(V[a],V[b],V[c]))
    const z0=Math.floor(min(V[a+2],V[b+2],V[c+2])),z1=Math.floor(max(V[a+2],V[b+2],V[c+2]))
    for(let z=max(low,z0);z<=min(z1,high);z++)for(let x=x0;x<=x1;x++){
      const id=key(x,z)
      if(!buckets.has(id))buckets.set(id,[])
      buckets.get(id).push(j)
    }
  }
  return (x,z)=>{
    let y=-Infinity
    const triangles=buckets.get(key(Math.floor(x),Math.floor(z)))
    if(!triangles)return y
    for(const j of triangles){
      const a=F[j]*STRIDE,b=F[j+1]*STRIDE,c=F[j+2]*STRIDE
      const ux=V[b]-V[a],uz=V[b+2]-V[a+2],vx=V[c]-V[a],vz=V[c+2]-V[a+2]
      const det=ux*vz-uz*vx
      if(abs(det)<1e-10)continue
      const px=x-V[a],pz=z-V[a+2],s=(px*vz-pz*vx)/det,t=(ux*pz-uz*px)/det
      if(s>=0&&t>=0&&s+t<=1)y=max(y,V[a+1]+s*(V[b+1]-V[a+1])+t*(V[c+1]-V[a+1]))
    }
    return y
  }
}
// Granite and rusty quartz collected in pockets on the sheltered side
// of real ford stones. These are submerged meshes, not flecks on the water.
function shallowGravel(m,from){
  const cached=m.R,bed=random(792053)
  const actualBed=kind=>kind===WET_STONE||kind===ROCK||kind===BED||kind===LEDGE||kind===STEP
  const height=(x,z)=>{
    const d=x-path(z),f=ford(d),u=(z-f.z)/(f.width+.27)
    return f.h+.025*sin(d*8.41+u*4.1)+.025*cos(d*11.4-u*8)
  }
  try{
    m.R=bed
    // The mild shoals raise real sand and stone just under the clear run.
    // Their submerged rims trail off into the irregular cut, rather than
    // forming an ungrounded level plate across the fording line.
    for(const [d,z,rx,rz,lift] of [[2.32,134.97,.61,.49,.19],[3.29,134.80,.71,.40,.19],
      [4.39,135.07,.93,.54,.20],[6.02,135.95,.67,.55,.17],[-1.91,134.10,.54,.43,.17]]){
      const x=path(z)+d,y=groundY(x,z),bank=height(x,z)
      const top=min(bank-.146,y+lift)
      const sy=top-y
      if(sy<.055)continue
      m.rock([x,y-sy*.34,z],rx,sy*1.38,rz,BED,1.12+bed()*.13,13,.22,'outcrop')
    }
    const measuredBed=bedSamples(m,from,m.m,actualBed)
    for(const [d,z,rx,rz,span] of [
      [1.93,134.67,.50,.65,45], [2.80,135.17,.61,.48,40], [4.33,134.62,.76,.52,54],
      [6.17,135.62,.53,.68,37], [7.86,136.32,.67,.39,32],[-1.90,134.16,.48,.64,38]
    ]){
      const x=path(z)+d
      for(let j=0;j<span;j++){
        const phase=bed()*TAU,run=Math.sqrt(bed()),p=x+rx*cos(phase)*run,q=z+rz*sin(phase)*run
        const side=p-path(q),f=ford(side)
        if(abs(side)<limit(q)+.55||abs(q-f.z)>f.width*.88)continue
        const ground=max(groundY(p,q),measuredBed(p,q))
        const here=height(p,q),head=here-ground
        if(head<.098||head>.535)continue
        const w=.023+bed()**1.48*.124
        const width=w*(.75+.31*bed()),length=w*(.81+.63*bed())
        const waterLine=min(here,height(p+width,q),height(p-width,q),height(p,q+length),height(p,q-length))
        const up=min(w*(.35+.33*bed()),waterLine-ground-.052)
        if(up<.013)continue
        const y=ground-.017
        m.rock([p,y,q],width,up,length,GRAVEL,.65+.66*bed(),j%3===0?7:5,0,'outcrop')
      }
    }
  }finally{m.R=cached}
}

// Camera-facing river shoulders have a few lower boughs between the
// large conifers. Place each onto actual dry rock or the rendered soil.
export const shelterSprigSites=Object.freeze([
  [51.93,3.27,1.26],[56.62,4.52,1.26],[60.31,6.88,1.12],
  [64.23,8.52,1.13],[68.10,9.36,1.47],[71.34,-9.91,1.29],
  [75.96,-7.75,1.35],[79.90,-5.89,1.15],[84.91,-4.04,1.33],
  [87.75,-3.11,1.26],[91.21,-4.05,1.32]
].map(Object.freeze))
export function shelterSprigs(m,base){
 if(base+SPAN<50||base>=96)return
 const dry=(x,z,pad=.17)=>z>49&&z<95&&abs(x-path(z))>2.38&&!wetBank(x-path(z),z,pad*.48)
 for(const [z,d,size] of shelterSprigSites){
   if(z<base||z>=base+SPAN)continue
   const x=path(z)+d,g=groundY(x,z)
   if(!dry(x,z,.72)||!dry(x-Math.sign(d)*.26,z,.56))continue
   const seat=m.solidAt([x,g+.91,z],0)
   const y=Number.isFinite(seat)?max(g,seat):g
   if(y>g+1.69)continue
   const n=y>g+.036?up:unit(groundY(x-.144,z)-groundY(x+.144,z),.288,groundY(x,z-.144)-groundY(x,z+.144))
   if(n[1]<.46)continue
   cliffSprig(m,[x,y,z],n,-Math.sign(d),size,random(Math.round(z*17353+d*6603)),dry)
 }
}
function waterways(m,base){
  const here=z=>z>=base&&z<base+SPAN
  const R=m.R
  const waterLip=(x,z)=>{
    const f=stream(z),u=x-path(z)-f.x
    return f.h+.04*sin(u*3.1+z*4.35)+.03*cos(z*3-u*6.0)
  }
  if(here(37))buildHiryu(m,{path,floor,stream,groundY,random})
  if(here(32)){
    // Moss cushions on emerged rocks divide the current into shorter,
    // quieter streaks. This is a landscape motif, not a mapped outcrop.
    const mossR=random(182793)
    for(const [z,d,size] of [[29.8,.75,1.04],[31.83,-.86,.83],[32.9,1.33,.62],[34.42,.34,.98],[36.4,-.56,1.18]]){
      const r=stream(z),x=path(z)+r.x+d,p=[x,r.h-size*.28,z]
      const first=m.m,firstVertex=m.n
      m.rock(p,size,size*.65,size*.87,ROCK,.70+.14*mossR(),11,1.25,'outcrop')
      const last=first+7*11*6
      for(let n=0;n<5;n++){
        const a=mossR()*TAU,q=.23+.30*mossR(),w=.19+.19*mossR()
        const f=[x+size*q*cos(a),r.h+size*(.19+.04*mossR()),z+size*q*sin(a)]
        const contact=rockTopAt(m,first,last,f[0],f[2])
        f[1]=Number.isFinite(contact)?contact-size*w*.16:p[1]
        m.rock(f,size*w,size*w*.55,size*w*.9,MOSS,.70+.24*mossR(),8,.66,'attached')
      }
      if(Math.abs(z-31.83)<.002)shapeHiryuCap(m,firstVertex,p,waterLip,false)
      wake(m,p,size,1379+Math.round(z*646),[.034,-.999],(u,k)=>{
        const s=stream(k),e=u-path(k)-s.x
        return s.h+.034*sin(e*3.1+k*4.35)+.03*cos(k*3-e*6)
      })
    }
  }
  if(base<110){
    // Soft arch-shaped turbulence wraps around stones, not across the whole river.
    for(let i=0;i<9;i++){
      const z=base+1+21*R(),r=stream(z),d=r.x+(R()-.5)*r.width*1.64
      if(abs(d)<.92&&z>55&&z<89)continue
      const a=.14+R()*.51,p=[path(z)+d,r.h-a*.47,z]
      const height=a*(.82+R()*.3)
      const first=m.n,y=m.rock(p,a,height,a*.81,WET_STONE,.85+R()*.36,8,.16,a>.40?'outcrop':'ground')
      if(isRoundHiryuWetStone(p[0],z))shapeHiryuCap(m,first,p,waterLip,true)
      if(y+height>r.h+.016)wake(m,p,a,Math.round(z*3211+i),[.039,-.999],(x,z)=>{
        const f=stream(z),u=x-path(z)-f.x
        return f.h+.04*sin(u*3.1+z*4.35)+.03*cos(z*3-u*6.0)
      })
    }
  }
  if(!here(fordZ))return
  const fordBottomAt=m.m
  // At the nearly level ford the flow is perpendicular to the walk.
  for(let k=0;k<=92;k++){
    const d=k*.45-20.6,river=ford(d),w=river.width
    const n=unit(.058,.995,.017)
    for(let j=0;j<=14;j++){
      const a=j/7-1,z=river.z+a*(w+.27)
      const y=river.h+.025*sin(d*8.41+a*4.1)+.025*cos(d*11.4-a*8)
      const q=m.point([path(z)+d,y,z],n,FALL,.88,a,d*.78)
      if(k&&j)m.cell(q-16,q-15,q,q-1)
    }
  }
  for(let i=0;i<116;i++){
    const d=(R()-.5)*38,p=ford(d),z=p.z+(R()-.5)*p.width*2.45
    const a=(i<43?.17:.061)+R()**2.3*(i<43?.72:.28)
    if(abs(d)<1.24||!wetBank(d,z,.08))continue
    const where=[path(z)+d,p.h-a*(i<43?.48:.64)-.04,z]
    const height=a*(.60+R()*.82)
    const y=m.rock(where,a,height,a*(.65+.52*R()),i<43?WET_STONE:BED,.74+R()*.45,i<43?9:6,i<43?.32:0)
    if(i%3===0&&i<43&&y+height>p.h+.006)wake(m,where,a,59119+i*12,[.99,.167],(x,z)=>{
      const q=x-path(z),f=ford(q),u=(z-f.z)/(f.width+.27)
      return f.h+.025*sin(q*8.41+u*4.1)+.025*cos(q*11.4-u*8)
    })
  }
  for(const s of [-1,1])for(let k=0;k<8;k++){
    const d=s*(.94+R()*2.6),river=ford(d),z=river.z+(s<0?-1:1)*(river.width+.64+R()*.84)
    const a=.47+R()*.8
    m.rock([path(z)+d,surface(d,z)-a*.33,z],a,a*(.52+R()*.49),a*1.07,WET_STONE,.86+R()*.32,10)
  }
  // Eroded granite and narrow mats on the dry sides of the ford. The
  // larger bank slabs are nested partly into the terrain to avoid floaters.
  const bankSeed=random(811042)
  for(const side of [-1,1])for(let j=0;j<18;j++){
    const d=side*(3.11+bankSeed()**1.2*7.56),river=ford(d)
    const out=j%2===0?1:-1,z=river.z+out*(river.width+.45+bankSeed()*.95)
    if(wetBank(d,z,.18))continue
    const a=.26+bankSeed()**2.3*.81,top=surface(d,z)
    const grade=hypot(surface(d+a*.36,z)-surface(d-a*.36,z),surface(d,z+a*.36)-surface(d,z-a*.36))/(a*.72)
    if(grade>1.05)continue
    const p=[path(z)+d,top-a*(.33+.23*grade),z]
    m.rock(p,a,a*(.47+.26*bankSeed()),a*(.96+bankSeed()*.37),
      j%4===0?WET_STONE:ROCK,.76+.26*bankSeed(),10,j%3===0?1.07:.39)
    if(j%5===1&&abs(d)<6.16&&grade<.45)fernShape(m,shift(p,.57*a,a*.48,.36*a),.37+.22*bankSeed(),false,.86)
  }
  for(const [d,z,rx,rz,h] of [[4.31,137.98,1.41,.97,.84],[5.84,138.53,1.87,1.08,.96],
    [7.52,138.18,1.64,.75,.77],[8.76,139.10,2.44,1.28,1.11],
    [11.41,138.91,2.01,1.31,.97],[13.02,139.61,2.62,1.51,1.23],[15.4,140.31,2.31,1.37,1.15]]){
    bankLedge(m,d,z,rx,rz,h,3861+Math.round(d*268))
  }
  // Upstream bank has longer, low exposed tiers. The foot of each
  // terrace is welded to the real river cut and the moss follows its
  // actual surface. Narrow gaps between tiers show the water.
  for(const [d,z,rx,rz,h] of [[-4.8,130.25,1.22,.68,1.02],[-6.45,129.85,1.53,.74,1.37],
    [-8.63,129.36,1.59,.81,1.18],[-10.55,129.4,1.81,.73,1.01]]){
    bankLedge(m,d,z,rx,rz,h,7616-Math.round(d*724))
  }
  for(const [d,z,bend,run] of [[-6.54,129.19,.58,1.3],[-8.83,128.57,-.57,1.46]]){
    const P=(a,b,y)=>{const zz=z+b,xx=path(zz)+d+a;return [xx,groundY(xx,zz)+y,zz]}
    m.tube([P(-bend*.60,-.46,-.17),P(bend*.31,-.11,.23),P(bend,.36,.14),
      P(bend*.68,run,-.15)],[.234,.164,.089,.024],ROOT,10,.85,.61,3.7+d*.19)
  }
  // Exposed cushions interrupt the moving reflections into separate runs.
  const eddies=random(209451)
  for(const [d,v,a] of [[2.5,.04,.44],[3.78,-.39,.61],[5.1,.35,.68],[6.33,-.52,.53],[8.21,.29,.80],
    [9.66,-.34,.67],[12.22,.38,.53]]){
    const r=ford(d),z=r.z+v*r.width,x=path(z)+d,p=[x,r.h-a*.28,z]
    m.rock(p,a,a*(.58+eddies()*.40),a*(.72+.31*eddies()),WET_STONE,.73+.23*eddies(),12,1.11,'outcrop')
    wake(m,p,a*.81,1979+Math.floor(d*915),[.995,.101],(x,z)=>{
      const q=x-path(z),f=ford(q),u=(z-f.z)/(f.width+.27)
      return f.h+.025*sin(q*8.41+u*4.1)+.025*cos(q*11.4-u*8)
    })
  }
  for(let k=0;k<10;k++){
    const z=130.5+k*.71+(R()-.5)*.17,d=(R()-.5)*.53
    const height=.34+R()*.18
    const w=.48+R()*.39,b=.37+R()*.2
    const p=[path(z)+d,floor(z)-height*.82,z]
    m.rock(p,w,height,b,STEP,.91+R()*.25,11,k%3===0?.46:.13,'ford-step')
    if(k%2===1&&wetBank(d,z))wake(m,p,.48+R()*.14,13805+k*713,[.992,.128],(x,z)=>{
      const q=x-path(z),f=ford(q),u=(z-f.z)/(f.width+.27)
      return f.h+.025*sin(q*8.41+u*4.1)+.025*cos(q*11.4-u*8)
    })
  }
  shallowGravel(m,fordBottomAt)
}
function fern(m,p,size,kind=FERN,seat=null) {
  const r=m.R,start=r()*TAU,shade=.77+.45*r(),count=kind===FERN?7:5
  const x=p[0],z=p[2],d=x-path(z)
  const close=m.nativeFlora&&(kind===FERN||kind===BUSH)&&bedding(z)&&abs(d)<4.3
  const overlap=close&&reservesFlora(d,z)&&p[1]<groundY(x,z)+.32
  const graft=close&&m.planted<16&&(size>.375||overlap)&&
    packBeddedFlora(m.nativeFlora,p,size,start,kind===BUSH,groundY,seat)
  for(let i=0;i<count;i++){
    const a=start+i*2.4,k=size*(.58+.55*r())
    // Draw the same RNG samples for unchanged neighbouring terrain.
    const pose=k*(.07+.87*r()),tone=shade*(.78+.4*r()),bend=k*(.2+r()*.19)
    if(!graft&&!overlap)m.spray(p,a,k,k*(kind===FERN?.64:.96),pose,kind,tone,bend)
  }
  if(graft){m.append(graft);m.planted++}
}
function branchCrossesClimb(a,b,r){
  if(max(a[2],b[2])<SCRAMBLE_START||min(a[2],b[2])>SCRAMBLE_END)return false
  const n=max(2,Math.ceil(hypot(...sub(b,a))/.21))
  for(let j=0;j<=n;j++){
    const t=j/n,z=mix(a[2],b[2],t)
    if(z<SCRAMBLE_START||z>SCRAMBLE_END)continue
    const d=abs(mix(a[0],b[0],t)-path(z)),h=mix(a[1],b[1],t)-floor(z)
    if(d<limit(z)+r+.18&&h>.76-r&&h<2.10+r)return true
  }
  return false
}
function cedar(m,p,radius,height,near) {
  const R=m.R
  const twist=TAU*R(),contrasting=near&&p[2]>273&&p[2]<342&&sin(p[0]*2.19+p[2]*.61)>.39
  const lean=(R()-.5)*height*(contrasting?.245:.15),extra=(R()-.5)*height*(contrasting?.192:.1)
  const levels=[-.1,.026,.09,.33,.64,.86,1]
  const axis=levels.map((k,i)=>shift(p,lean*k+sin(k*8+twist)*k,
    i===0?-1:k*height,extra*k+.4*k*cos(k*8)))
  const w=[1.76,1.37,1,.85,.59,.33,.08].map(t=>t*radius)
  const bright=.74+.46*R()
  m.tube(axis,w,BARK,near?16:7,bright,0,undefined,true)
  if(near)for(let i=0;i<7;i++){
    const a=twist+TAU*i/7,k=radius*(1.8+R()*1.85)
    const nearGrove=p[2]>271&&p[2]<317
    let root=[ring(p,a,radius*.54,radius*(nearGrove?1.05:1.86)),
      ring(p,a+.09,radius*1.13,radius*(nearGrove?.44:.63)),ring(p,a-.19,k*.7,nearGrove?.135:.23),
      ring(p,a,k,-.11),ring(p,a+.13,k*1.38,-.45)]
    root=root.map((q,j)=>{
      if(j===0)return q
      const d=q[0]-path(q[2]),edge=abs(d)
      q[1]=mix(q[1],groundY(q[0],q[2])+[0,.5,.12,.02,-.21][j],min(1,j*.4))
      if(edge<1.55)q[1]=min(q[1],floor(q[2])-.12+(j>=3?.08:0))
      return q
    })
    const radii=(nearGrove?[.38,.27,.185,.086,.022]:[.44,.35,.25,.12,.029]).map(k=>k*radius)
    const ridgeButtress=p[2]>501&&p[2]<520&&radius>.47&&abs(p[0]-path(p[2]))<6
    // Outside the original showcase of a few mature cedars, the same
    // steep terrain exposes unsupported root chords. Use a compact
    // terrain-seated rib wherever the actual route's bank needs it.
    const upperSeat=root[0][2]>425&&root[0][2]<545&&radius>.14&&
      abs(root[0][0]-path(root[0][2]))<9.5&&needsRootSeat(root,radii,groundY)
    if(ridgeButtress||upperSeat){
      R() // Preserve the seeded forest.
      const rows=packRidgeCedarRoot(m,root,radius,{path,limit,groundY},bright,!ridgeButtress)
      const mid=rows[Math.floor(rows.length*.5)]
      root[2]=mid[Math.floor(mid.length*.5)]
    }else{
      if(p[2]>276&&p[2]<316&&radius>=.44&&root[0][2]>274&&
         root.slice(2).some(q=>abs(q[0]-path(q[2]))<2.48)){
        const runner=finishedGroveRunner(root,radii,groundY)
        m.tube(runner.points,runner.widths,ROOT,8,bright)
        root[2]=runner.joins[2]
      }else if(p[2]>93&&p[2]<425&&radius>.36&&abs(p[0]-path(p[2]))<6.4&&needsRootSeat(root,radii,groundY)){
        const runner=groundGroveRunner(root,radii,groundY,.26)
        m.tube(runner.points,runner.widths,ROOT,7,bright)
        root[2]=runner.joins[2]
      }else m.tube(root,radii,ROOT,near?8:6,bright)
    }
    if(i%3===0&&k>.85){
      const fork=root[2],q=ring(fork,a+.78,k*.43,-.038),r=ring(q,a+.53,k*.36,-.087)
      for(const t of [q,r]){
        t[1]=min(t[1],groundY(t[0],t[2])+.013)
      }
      m.tube([fork,q,r],[radius*.16,radius*.078,.014],ROOT,6,bright*.92)
    }
  }
  // Offset, sagging branches with many overlapping leaf sprays.
  const b=near?8:4
  for(let i=0;i<b;i++){
    const a=twist+2.4*i,mid=i<2?3:4
    const primary=axis[mid],len=(.125+.15*R())*height
    const oldStart=shift(primary,0,(R()-.5)*.245*height,0)
    const elbow=ring(oldStart,a+.2,len*.39,len*(R()-.25)*.65)
    const tip=ring(elbow,a,len*.61,len*(R()-.46)*.56)
    const thick=radius*(.16+.26*R())
    // Hold the authored foliage tips and old seeded positioning exactly;
    // only the branch's insertion slides back onto the actual bole.
    const candidate=(m.branchOrigin??nearBranchOrigin)(axis,oldStart,near,p[2],p[0]-path(p[2]),radius)
    const seated=near?candidate:branchAxisAt(axis,oldStart[1])
    const start=branchCrossesClimb(seated,elbow,thick)?oldStart:seated
    const routeClear=()=>!branchCrossesClimb(oldStart,elbow,thick)&&!branchCrossesClimb(elbow,tip,thick*.64)
    // Keep mossy lateral branches, but arch any low bough that would put
    // the walker inside solid wood now that the terrain climbs more steeply.
    if(!routeClear()){
      elbow[1]+=1.26;tip[1]+=1.63
      if(!routeClear())continue
    }
    if(near||i<2)m.tube([start,elbow,tip],[thick,thick*.6,.027],LOG,5,bright*.88)
    else m.tube([start,elbow,tip],[thick*.71,thick*.43,.013],LOG,3,bright*.88,0,a)
    if(i<3&&near&&closeTreeTips(p[0]-path(p[2]),p[2],radius)&&sin(p[2]*.87+p[0]*1.7+i)>.05)
      packBranchTips(m,elbow,a+.23,.85+radius*.22,.09,bright*.95,
        Math.trunc(8393*p[2]+727*p[0]+1157*i),{path,floor,limit})
    for(let j=0;j<(near?6:4);j++){
      const v=a+(j%2?1:-1)*(.6+R()*.9)
      const from=j<2?elbow:tip
      const k=.91+R()*2.18,rise=(R()-.43)*k*1.24,tint=(.76+.72*R())*(i<2?.9:1)
      if(branchCrossesClimb(from,ring(from,v,k,rise),k*.19))continue
      m.spray(from,v,k,k*1.12,rise,j%3===0?NEEDLE:LEAF,tint)
      if(near&&j<4){
        const q=ring(from,v,k*.65,-.15)
        if(!branchCrossesClimb(q,ring(q,v-.88,k*.56,.3*k),k*.16))
          m.spray(q,v-.88,k*.56,k*.63,.3*k,NEEDLE,1.18)
      }
    }
  }
  if(near&&radius>.39&&sin(p[0]*9.1+p[2]*.73)>.51){
    const a=twist+.83+R()*.74,total=height*(.24+R()*.24)
    const start=axis[3],elbow=ring(start,a,total*.22,total*.26)
    const fork=ring(elbow,a+.24,total*.23,total*.42),tip=ring(fork,a-.37,total*.16,total*.24)
    m.tube([start,elbow,fork,tip],[radius*.48,radius*.31,radius*.15,.017],BARK,near?9:6,bright*.92)
    for(let j=0;j<8;j++){
      const q=ring(fork,a+j*1.13,.26+R()*1.53,(j%3)*1.23)
      m.spray(q,a+j*2.42,1.18+R()*2.22,1.62+R()*.48,.32+R()*.91,j%3===0?NEEDLE:LEAF,bright)
    }
  }
  for(let j=0;j<7;j++){
    const length=2.6+R(),rise=(R()-.44)*5,tint=.9+R()*.32
    const pose=p[2]>31&&p[2]<111
      ?ravineCrownPose(axis[5],axis[6],j,7,length,3.1,rise)
      :{anchor:axis[5],length,width:3.1,rise}
    m.spray(pose.anchor,twist+2.4*j,pose.length,pose.width,pose.rise,LEAF,tint)
  }
  if(mainCedarSite(p[2],p[0]-path(p[2]),radius)){
    const used=m.ravineBoughTriangles||0
    const boughs=mainCedarRavineBoughs({p,axis,r:radius,h:height,light:bright},{Mesh,path,limit,floor,groundY,random})
    if(boughs.indices.length&&used+boughs.indices.length/3<=5100){
      m.append(boughs);m.ravineBoughTriangles=used+boughs.indices.length/3
    }
  }
  if(ravineDepthSite(p[2],p[0]-path(p[2]),radius)){
    const used=m.ravineDepthTriangles||0
    const packet=ravineDepthCanopy({p,axis,r:radius,h:height,light:bright},{Mesh,path,floor,limit,groundY,random,wetBank})
    if(packet.indices.length&&used+packet.indices.length/3<=2200){
      m.append(packet);m.ravineDepthTriangles=used+packet.indices.length/3
    }
  }
  if(ravineLeaderSite(p[2],p[0]-path(p[2]),radius)){
    const used=m.ravineLeaderTriangles||0
    const crown=ravineCedarLeader({p,lower:axis[5],tip:axis[6],r:radius,h:height,light:bright},{Mesh,path,floor,limit,groundY,random})
    if(crown.indices.length&&used+crown.indices.length/3<=2900){
      m.append(crown);m.ravineLeaderTriangles=used+crown.indices.length/3
    }
  }
}
function forest(m,base) {
  const R=m.R
  const room=(d,z,r)=> {
    if(z>543||abs(d)<1.56+r*1.4||z>262&&z<295&&seepDepth(d,z)>.52)return false
    if(z>213&&z<235&&d>0&&d<10)return false
    if(z>101.9&&z<105.4&&d<0&&d>-4.47&&r>.17)return false
    // Keep the front of the three reconstructed old-growth figures
    // visible without thinning the surrounding background forest.
    if(z>352&&z<361.4&&d<0&&d>-5.41&&r>.16)return false
    if(z>386.5&&z<392.65&&d>0&&d<4.42&&r>.16)return false
    if(z>405&&z<424&&abs(d)<5)return false
    if(z>122&&z<144){
      const w=ford(d)
      if(abs(z-w.z)<w.width+1.1+r)return false
    }
    if(z>239&&z<247&&d<-1.6&&d>-6)return false
    if(z<132){
      const creek=stream(z)
      if(abs(d-creek.x)<creek.width+1.1||z>56&&z<88&&abs(d)<11)return false
    }
    return true
  }
  // Near bank: rocks of different scales and epiphytic ferns.
  for(let i=0;i<264;i++){
    const z=base+SPAN*R(),sign=R()>.5?1:-1
    const D=1.28+R()**2*16,d=D*sign
    const point=[path(z)+d,surface(d,z),z]
    const size=min(.13+pow(R(),2.55)*1.65,(D-1.05)*.65)
    if(z<543&&(z<214||z>234||d<0)&&(z<403||z>425||D>4.2)){
      // The first opening on the right reveals the new rain-cut channel
      // between its rock banks; the centre remains shallow and legible.
      const poolNotch=z>274.97&&z<278.1&&d>1.99&&d<3.8&&size>.48
      const keepRill=z>266&&z<274.9&&d>1.75&&d<4.05&&size>.34||poolNotch
      const above=keepRill?m.n:-1,baseFace=m.m
      const h=size*(.65+.58*R())
      const rim=D<5.1&&size>.38&&i%3===1&&z>21? .63 : 0
      const reach=size*(.65+.4*R())
      let pivot=point[1]-h*.24,fordFace=false
      const dryFord=z>123&&z<144&&D>3.35&&size>.20&&!wetBank(d,z,.58)
      if(size>.37||dryFord){
        const [x,,zz]=point,baseHeight=groundY(x,zz)
        const foot=min(groundY(x-size*.80,zz),groundY(x+size*.80,zz),
          groundY(x,zz-reach*.76),groundY(x,zz+reach*.76))
        // A corner in the high bank is not enough contact for a loose
        // boulder where its visible side hangs out over a deep cut.
        if(baseHeight-foot>max(.59,size*.81))pivot=min(pivot,foot+h*.48)
        if(dryFord&&baseHeight-foot>max(.105,size*.39)){
          fordFace=true
          pivot=min(pivot,baseHeight-h*.25)
        }
      }
      const dry=size>.54&&D>2.2&&!wetBank(d,z,.48)
      const fixed=dry&&((z>266&&z<315)||(z>426&&z<532))
      const climbRock=fixed&&D<9.2&&z>426&&z<532&&(D<6.55||i%3!==1)&&(size>.71||D<4.75)
        &&clearOfClimbTrunks(point[0],z)
      const exposedBank=dry&&z>25&&z<48&&d<-7.0
      // Only shape the large dry bank rocks off the walking corridor.
      const joined=z>=51.7&&z<=56.1&&d< -8.1&&d> -11.1&&size>.67
      const arrival=d< -8.05&&d>-12.65&&size>.40&&z>-9.5&&z<17.2
        &&!wetBank(d,z,.52)
      const footing=arrival?min(pivot,groundY(point[0],z)-h*.42):
        joined?min(pivot,groundY(point[0]+.43,z+.31)-h*.28):pivot
      const first=m.m,y=m.rock([point[0],footing,z],arrival?size*1.13:joined?size*.84:fordFace?size*1.12:size,arrival?h*.77:joined?h*.48:h,
        arrival?reach*1.32:joined?reach*1.26:reach,ROCK,.76+.38*R(),D<6&&size>.3?8:5,rim,
        arrival?'arrival-face':fordFace?'ford-face':exposedBank||joined?'bankface':climbRock?'climb-outcrop':fixed?'rockbank':'ground')
      if(i%8===0&&D<8&&!wetBank(d,z,.27)){
        const scale=.25+.38*R(),ground=groundY(point[0],z)
        // The sculpted host may slope, be partly buried or have a split top.
        // Cast against its real triangle surfaces before attaching the fern.
        const hit=rockTopAt(m,first,m.m,point[0],z)
        const seat=Number.isFinite(hit)&&hit>ground+.05?hit:null
        const p=[point[0],max(ground,seat??-Infinity)-.024,z]
        fern(m,p,scale,FERN,seat)
      }
      if(above>=0){m.n=above;m.m=baseFace}
    }
    if(i<106 && room(d,z,-.36))fern(m,onGround(point,-.035),(.29+R()*.68)*(z>280&&z<384?1.3:1),R()>.68?BUSH:FERN)
    if(i<62&&z<540&&!wetBank(d,z,.06)){
      const q=sign*(.75+.55*R())
      if(z>18&&(z<56||z>89))m.rock([path(z)+q,surface(q,z)-.02,z],.08+.1*R(),.055+.09*R(),.16,z<SCRAMBLE_START?STEP:SCREE,.83+R()*.25,5)
    }
  }
  for(let i=0;i<97;i++){
    const z=base+SPAN*R(),D=1.8+pow(R(),1.5)*34,d=(i%2?1:-1)*D
    const width=.18+pow(R(),2.4)*(D>15?.65:.86)
    if(!room(d,z,width))continue
    // Keep an unbroken understory shape but clear the sight lines between
    // the old canted trees. Far trunks mix with new broadleaf forms.
    if(abs(d)<7.6&&((z>280.5&&z<295.7)||(z>298.25&&z<308.3)||(z>320.3&&z<332.2))&&
       (sin(z*.91+d*.56)>.11||d>1.61&&z>289&&z<304))continue
    const pos=onGround([path(z)+d,0,z])
    const first=m.n,last=m.m
    cedar(m,pos,width,10+6*width+8*R(),D<9)
    const rillWindow=width<.51&&d>1.99&&d<3.49&&((z>267.4&&z<269.9)||(z>276.0&&z<278.3))
    const rockyRim=width>.34&&d>13.4&&d<19.8&&z>80.3&&z<87.1
    if(rillWindow||rockyRim||z<150&&D>4.0&&steepRoot(pos[0],z,width,groundY)){m.n=first;m.m=last}
    else m.stems.push([pos[0],pos[2],width])
  }
  // Fallen wood near the moss garden.
  for(let j=0;j<4;j++){
    const z=base+SPAN*R(),d=(j%2?1:-1)*(3+R()*7),run=3.1+R()*5
    if(!room(d,z,.3)||z+run>544)continue
    const a=onGround([path(z)+d,0,z],.14),b=onGround([path(z+run)+d,0,z+run],.08)
    const c=onGround(shift(a,.28,0,1.25),.17)
    const elbow=onGround(shift(c,(b[0]-c[0])*.53,0,(b[2]-c[2])*.53),.15)
    const seated=seatVisibleTrunk([a,c,elbow,b],[.32,.29,.235,.18],{groundY,path,limit,wetBank})
    m.tube(seated.points,seated.radii,LOG,8)
    m.tube([c,shift(c,d>0?-.82:.85,1,.5)],[.13,.04],LOG,5)
  }
  if(base<137)for(let j=0;j<57;j++){
    const z=base+SPAN*R(),r=stream(z),d=r.x+(R()-.5)*r.width*2.4
    if(z>129||abs(d)<1.6&&!(z>58&&z<86))continue
    const a=.15+1.25*pow(R(),2)
    m.rock([path(z)+d,r.h-a*.41,z],a,a*(.71+.73*R()),a*.86,ROCK,.75+R()*.33,8)
  }
}
function litter(m,base) {
  const R=random(base*47+194)
  for(let i=0;i<260;i++){
    const z=base+R()*SPAN
    if(z>542||z<17||z>54&&z<90)continue
    const d=(R()<.5?1:-1)*(R()*.84+.5)
    if(wetBank(d,z,.14))continue
    const p=[path(z)+d,surface(d,z)+.046,z]
    const a=R()*TAU,l=.042+.105*R()
    const shade=R()
    if(z>273&&z<319){
      if(i%3===0&&abs(d)>limit(z)*.83&&l>.062){
        packTreadLeaf(m,p[0],z,a,l*.94,shade,groundY)
      }
    }else if(i%2===0&&l>.051){
      // Paper diamonds were raised above the terrain even in close view.
      // Use half the count, each an actually seated six-triangle leaf.
      // Preserve all previous random draws and the trail's solid surface.
      packTreadLeaf(m,p[0],z,a,l*1.18,shade,groundY,
        (x,z)=>z>17&&!boardwalkAt(z)&&!wetBank(x-path(z),z,.12))
    }
  }
  let nativeFloor=0
  for(let j=0;j<80;j++){
    const z=base+R()*SPAN
    if(z>541||z>54&&z<89||z>215&&z<230)continue
    const d=(R()<.5?1:-1)*(1.21+R()**2*2.8)
    if(wetBank(d,z,.14))continue
    const p=[path(z)+d,groundY(path(z)+d,z)-.03,z]
    const k=.13+R()*.51
    // The nearest moss glades used to add a second layer of perforated
    // card silhouettes over the Blender plants. Thin the duplicates, but
    // selectively replace empty camera-side pockets with the native mesh.
    const foreground=m.nativeFlora&&bedding(z)&&abs(d)<3.69
    const overlap=foreground&&reservesFlora(d,z)
    const rillView=foreground&&d>1.38&&d<3.01&&z>266&&z<280.2
    const graft=(rillView||foreground&&z>264&&z<311&&abs(d)<2.46)&&!overlap&&k>.36&&nativeFloor<4&&
      packBeddedFlora(m.nativeFlora,p,k*.93,TAU*abs(sin(z*3.853+d*.72)),j%3===2,groundY)
    for(let q=0;q<5;q++){
      const a=TAU*R(),rise=k*(.38+R()*.8),shade=.94+.5*R()
      if(!graft&&!overlap&&(!rillView||q===0||q===2))m.spray(p,a,k*.87,k*.57,rise,q%2?FERN:BUSH,shade,k*.22)
    }
    if(graft){m.append(graft);nativeFloor++}
  }
}
function footway(m,base) {
  const R=m.R
  for(let s=0;s<SPAN*4;s++){
    const z=base+s*.25,centre=path(z),height=floor(z)
    if(s%4===0&&((z>=51&&z<55)||(z>=89&&z<93)))
      approachRail(m,z,{path,floor,groundY})
    if(boardwalkAt(z)){
      const suspension=z>=55
      const width=suspension?1.46:1.83
      const wobble=.008*sin(z*19.4)+.004*cos(z*27.6)
      const grade=(floor(z+.13)-floor(z-.13))*.07+.006*sin(z*8.2)
      plank(m,{x:centre,y:height+wobble,z,w:width+R()*.055,d:.218+.011*R(),shade:.77+.25*R(),bend:grade,span:suspension})
      if(s%4===0){
        if(suspension)bridgeStation(m,z,{path,floor,groundY})
        else for(let sign of [-1,1]){
          const p=[centre+sign*(width/2-.055),height,z]
          if(z===-5||z===16)packEntryEnd(m,z===-5?-5:17,sign,{path,floor,groundY})
          if(s%8===0){
            packEntryRailCoupling(m,p,sign)
            packEntryPost(m,p,groundY,11*R())
          }
          for(const h of [1,.49,-.11]){
            // Consume the legacy tube seed so plank shifts, later roots,
            // and all other geometry retain the exact original sequence.
            R()
            packEntryBeam(m,z,h,sign,{path,floor})
          }
        }
      }
    } else if(s%2===0&&z>17&&z<SCRAMBLE_START){
      // Consume the old dressing's random sequence in this short region
      // but don't keep its stone steps. Nearby forest and crossing stay put.
      const discard=kusugawaSegment(z),n=m.n,f=m.m

      if(z>260&&z<329){
        const Q=random(824733+Math.round(z*132))
        const exposure=.53+.32*sin(z*.762)+.15*sin(z*1.81)
        const side=Q()<.5?-1:1,d=side*(.51+Q()*.63)
        if(Q()>.29-exposure*.22){
          const r=.15+Q()**1.62*.42,h=r*(.44+.23*Q())
          const sink=h*(.51+Q()*.31),stretch=r*(.66+.65*Q()),shade=.66+.22*Q()
          const q=treadStonePose(d,z,r,h,stretch)
          m.rock(onGround([path(q.z)+q.d,0,q.z],-sink-q.sink),q.rx,q.ry,q.rz,
            ROCK,shade,8,.27)
        }
        if(Q()>.73&&exposure>.43){
          const trace=(q,t,lift)=>onGround([path(z+t)+q,0,z+t],lift)
          m.tube([trace(d*2.03,-.36,-.185),trace(d*1.06,-.13,-.071),
            trace(d*.65,.18,-.036),trace(d*.22,.38,-.096)],
            [.163,.093,.049,.012],ROOT,8,.83,0,Q()*11)
        }
        continue
      }
      const rise=floor(z+.3)-floor(z-.3)
      if((z<130||z>137.2)&&(rise>.082||R()<.23)){
        const d=R()*.84-.42
        const k=.26+R()*.15
        if(z>143&&z<409&&R()<.13){
          const s=R()<.5?1:-1
          const fork=(d,lift,dz)=>[path(z+dz)+d,surface(d,z+dz)+lift,z+dz]
          const start=fork(s*1.59,-.113,-.46),curve=fork(s*.73,-.065,-.09)
          const tip=fork(-s*1.37,-.094,-.31)
          const wood=(points,radii,sides,shade)=>{
            // These roots run almost crosswise. Follow the actual land
            // between the bends instead of using unsupported round chords.
            if(z>237.5&&z<263.)compactCedarRib(m,points,radii,shade,groundY,11*R())
            else m.tube(points,radii,ROOT,sides,shade)
          }
          wood([start,curve,fork(0,-.048,.22),fork(-s*.54,-.013,.076),tip],
            [.226,.145,.076,.059,.026],9,.83+R()*.23)
          if(R()<.65)wood([curve,fork(s*.92,-.031,.38),fork(s*1.61,-.081,.98)],
            [.081,.047,.016],6,.83+R()*.25)
        }else{
          const giant=R()<.46,px=giant?.65+R()*.39:.31+R()*.36
          // Local loose stones sit under the old timbers, rather than
          // appearing through their surfaces. Never change the tread map.
          const pin=protectsCedarFooting(z)?(giant?.156:.102):0
          const base=approachZ(z)?groundY(centre+d,z)-k*.97:height-(giant?.208:.234)-pin
          m.rock([centre+d,base,z],px,k,.25+R()*.24,STEP,.77+.29*R(),giant?9:7)
          if(!giant||R()<.65){
            const x=centre-Math.sign(d)*(.45+R()*.35)
            m.rock([x,approachZ(z)?groundY(x,z+.19)-k*.72:height-.159-(pin>0?.088:0),z+.19],.23+R()*.42,k*.76,.26+R()*.16,STEP,.62+.39*R(),8)
          }
        }
      }
      if(discard){m.n=n;m.m=f}
    }
  }
}

// Exposures occur in pockets where rain has washed out the soil. Avoid
// evenly spaced crosswise slabs, and bury any obstacle across the tread.
function roughClimb(m,base){
  if(base+SPAN<=SCRAMBLE_START||base>=SCRAMBLE_END)return
  const R=random(249013+base*5561),z0=max(base,SCRAMBLE_START),zn=min(base+SPAN,SCRAMBLE_END)
  const at=(d,z,y=0)=>onGround([path(z)+d,0,z],y)
  for(let z=z0+.32+R()*.43;z<zn;z+=.29+R()**.78*.91){
    const fade=scramble(z),s=R()>.5?1:-1
    const eroded=.56+.28*sin(z*.625+s*.7)+.16*cos(z*1.848)
    const d=s*(.21+.95*R()**.83)
    if(R()>.16||eroded>.59){
      const cluster=1+Math.floor(R()*4*(.53+eroded))
      for(let j=0;j<cluster;j++){
        const zz=z+(R()-.5)*.42,dd=d+(R()-.5)*.69
        const size=.059+.32*R()**1.78,h=size*(.29+.47*R())
        m.rock(at(dd,zz,-h*(.56+.13*R())),size,h,size*(.48+.82*R()),SCREE,
          .62+.34*R(),size>.18?9:6)
      }
    }
    if(fade>.2&&eroded>.57&&R()<.34&&abs(d)>.54){
      const slab=.30+R()*.38,h=slab*(.43+.57*R())
      const dz=z+(R()-.5)*.44,side=s*(.72+R()*.7)
      m.rock(at(side,dz,-h*.72),slab,h,slab*(.76+R()*.72),SCREE,.82+.18*R(),11,R()*.49)
    }
    if(fade>.08&&R()<.28){
      const lead=at(s*(1.21+R()*.52),z+.29,-.16)
      const curve=at(s*(.50+R()*.25),z,-.075)
      const elbow=at((R()-.5)*.37,z-.23,-.058)
      const tail=at(-s*(.61+R()*.54),z-(.46+R()*.41),-.12)
      m.tube([lead,curve,elbow,tail],[.147,.112,.064,.021],ROOT,8,.71+.29*R())
      if(R()<.7)m.tube([curve,at(s*.29,z+.19,-.039),at(s*.52,z+.66,-.083)],[.060,.044,.013],
        ROOT,6,.79+.23*R())
    }
    if(R()<.24&&fade>.2){
      const d0=s*(.56+R()*.23)
      litterPile(m,at(d0,z),.15+.16*R(),5+Math.round(R()*4))
    }
  }
  for(const [z,d,size] of [[454.5,-.54,.49],[474.1,.62,.47],[491.7,-.46,.57],[501.3,.62,.58],
    [506.8,-.43,.44],[514.27,-.63,.52],[523.13,.66,.63],[533.6,-.55,.40]]){
    if(z<z0||z>=zn)continue
    const h=size*(.52+.11*R()),point=at(d,z,-h*.58)
    m.rock(point,size,h,size*(.95+R()*.37),SCREE,.76+.17*R(),12,.85)
    m.rock(at(d*1.47,z-.24,-h*.68),size*.65,h*.89,size*.54,ROCK,.73,10,.74)
    const root=at(d*1.89,z+.71,-.080),bridge=at(d*.79,z+.22,-.079),tip=at(-d*.36,z-.18,-.074)
    m.tube([root,bridge,tip],[size*.24,size*.105,.022],ROOT,9,.78+.06*R())
  }
}

function oldGrowth(m,d,z,height,lean){
  const R=m.R,p=onGround([path(z)+d,0,z],-.28)
  const w=(.87+height*.025),s=Math.sign(d)
  const axis=[p,shift(p,s*.14,height*.065,-.04),
    shift(p,s*.36,height*.163,-.03),shift(p,s*.4+lean*.11,height*.34,.15),
    shift(p,lean*.57,height*.53,.29),shift(p,lean*.71,height*.73,.52),
    shift(p,lean,height*.90,.81),shift(p,lean*1.10,height,1.0)]
  m.tube(axis,[1.37,1.06,.87,.68,.56,.41,.27,.06].map(t=>w*t),
    OLD_CEDAR,16,.71+.12*R(),1.09)
  const start=axis[2],b=shift(start,-s*1.09,height*.084,.64)
  const fork=shift(b,-s*.58,height*.16,1.03),u=shift(fork,s*.36,height*.15,.57)
  const v=shift(fork,-s*.52,height*.11,1.13)
  m.tube([start,b,fork,u],[w*.48,.43,.20,.086],OLD_CEDAR,12,.81)
  m.tube([b,fork,v],[w*.32,.26,.07],OLD_CEDAR,10,.83)
  for(let i=0;i<8;i++){
    const a=i*2.4+.24*R(),r=(1.15+R())*w
    const from=ring(axis[1],a,w*.56,-.14),hinge=ring(p,a,r*.77,.09)
    hinge[1]=groundY(hinge[0],hinge[2])+.20
    const tail=ring(p,a+.11,r*1.40,0)
    tail[1]=groundY(tail[0],tail[2])-.20
    if(abs(tail[0]-path(tail[2]))>1.53)
      m.tube([from,hinge,tail],[w*.25,w*.14,.023],ROOT,8,.73+.18*R(),.91)
  }
  // Open intervals in the canopy, plus drooping groups at the forks.
  for(let j=0;j<26;j++){
    const a=j*2.393+R()*.74,point=j%6<2?shift(fork,0,.30+1.24*R(),0):axis[4+j%3]
    const l=1.17+R()*2.74
    m.spray(ring(point,a,.39+R()*1.38,.56*R()),a,l,l*(.84+.22*R()),
      (R()-.42)*1.77,j%3===1?BROADLEAF:j%3===2?LEAF:NEEDLE,.77+.326*R(),.17+.32*R())
  }
}

function summitCrown(m,p,size,stem){
  const R=m.R
  const base=shift(p,(R()-.5)*size*.71,size*(.58+R()*.27),(R()-.5)*size)
  const foot=onGround(p,-.14),joint=shift(p,.06,.44*size,0)
  if(stem)m.tube([foot,joint,base],[.13*size,.081*size,.032*size],ROOT,7,.70)
  else m.tube([foot,joint,base],[.077*size,.048*size,.024*size],ROOT,5,.68,0,p[0]*.09)
  const t=TAU*R(),n=stem?8:6,phase=.72+R()*.37
  for(let i=0;i<n;i++){
    const a=t+i*2.41+R()*.55,w=size*(.28+.34*R()**1.25)
    const q=ring(base,a,i===0?0:size*(.17+.51*R()),i===0?size*.28:(R()-.52)*size*.64)
    m.rock(q,w*.62,w*(.22+.28*R()),w*(.41+.37*R()),CROWN,phase*(.72+R()*.21),8)
    if(p[2]<END+14&&i>0){
      const fork=shift(base,0,-size*.12,0)
      m.tube([fork,q],[size*.043,size*.017],ROOT,5,.69,0,i*.3)
    }
    const close=stem||p[2]<END+11
    for(let k=0;k<(close?10:5);k++){
      const t=a+k*2.39+.84*R(),l=w*(.49+.64*R())
      const h=ring(q,t,w*(.16+R()*.56),w*(.16+.62*R()))
      m.spray(h,t-.32,l,l*(.88+R()*.55),(R()-.56)*l*.76,BROADLEAF,
        phase*(.74+.48*R()),l*(.10+R()*.29))
      if(close&&k%3===0){
        const point=ring(h,t,l*.37,l*.12),blade=l*(.18+.18*R())
        leafBlade(m,point,t+.72,blade,blade*.31,blade*.14,FROND,phase*(.88+.30*R()))
      }
    }
  }
}

function graniteShelf(m,h){
  const rows=27,count=104,shelf=[]
  for(let j=0;j<=rows;j++){
    const row=[],r=j/rows
    for(let i=0;i<count;i++){
      const a=i*TAU/count,lobe=(1+.077*cos(a*3+.18)+.031*cos(5*a-1.7))*r
      const x=5.31*sin(a)*lobe
      const front=cos(a)
      const rear=1.-smooth(-.92,-.38,front)
      const z=(front>.0?2.2:3.64)*front*lobe+.018
        -rear*lobe*lobe*(.64+.108*sin(a*6.)+.080*cos(a*9.))
      const seam=smooth(.74,.98,sin(x*1.45+z*.64+.37*sin(z*1.7)))*.049
      const fracture=abs(z-(x*.391-.86+.16*sin(x*1.57+.11*(z+END))))
      const fissure=(1-smooth(.02,.127,fracture))*smooth(-4.62,-3.87,x)*(1-smooth(1.94,2.59,x))
      const rough=.062*sin(x*1.113+z*2.1)*sin(z*1.53-.60*x)-seam-.081*fissure
      // The back of the slab blends into the climb on a worn diagonal
      // shoulder; retain the steep outboard sides and the exposed lip.
      const contact=smooth(.48,.94,r)*rear
      const rounded=(.66+.25*sin(a-.4)+.11*sin(a*7))*
        mix(smooth(.76,1,r),smooth(.50,.99,r),rear)+contact*(.090*x+.06*sin(a*11))
      // A few broad spalled plates with narrow steps, all part of the
      // same bedrock surface. Soft corners leave no disconnected flakes.
      const veins=z+x*.329+.13*sin(x*1.13+z*.67)
      const surfacePlate=smooth(-.61,-.49,veins)*(1.-smooth(.06,.27,veins))
      const tipPlate=smooth(.70,.83,veins)*(1.-smooth(1.18,1.35,veins))
      const overlap=smooth(-4.93,-4.18,x)*(1.-smooth(-2.77,-2.47,x));
      const split=abs(x+3.15+.18*z+.18*cos(z*1.4));
      const hardEdge=overlap*smooth(-2.79,-1.37,z)*(1.-smooth(.12,.99,z));
      const face=(.068*surfacePlate-.051*tipPlate+.269*hardEdge-.125*(1.-smooth(.054,.22,split))*hardEdge)
        *(1.-smooth(.79,1.,r))
      const roll=.041*sin(x*1.63+z*.81)*(1.-smooth(.76,1.,r))
      const y=h+.16-.26*r*r-rounded+rough+face+roll
      row.push([x,y,END+z])
    }
    shelf.push(row)
  }
  for(let j=0;j<=rows;j++)for(let i=0;i<count;i++){
    const a=(i+1)%count,b=(i+count-1)%count
    const along=sub(shelf[j][a],shelf[j][b])
    const out=sub(shelf[min(rows,j+1)][i],shelf[max(0,j-1)][i])
    const q=m.point(shelf[j][i],j?cross(out,along):up,GRANITE,1,0,0)
    if(j){const next=i===count-1?q-i:q+1;m.cell(q-count,next-count,next,q)}
  }
  const rim=shelf[rows]
  // Retain the natural overhang but connect its lower rock strata back
  // into the cliff instead of leaving the summit as an open disc.
  const footing=rim.map(([x,y,z],i)=>{
    const a=i*TAU/count,ledge=.19+.13*cos(7*a)
    const q=[x+ledge*sin(a),y,z+ledge*cos(a)]
    q[1]=min(y-.18,groundY(q[0],q[2])-.31)
    return q
  })
  const broken=rim.map((p,i)=>{
    const b=footing[i],w=.38+.12*sin(i*.38)+.067*cos(i*1.3)
    return [mix(p[0],b[0],.82),mix(p[1],b[1],w),mix(p[2],b[2],.82)]
  })
  for(let i=0;i<count;i++){
    const k=(i+1)%count
    if(rim[i][1]-footing[i][1]<.31&&rim[k][1]-footing[k][1]<.31)continue
    m.rect(rim[i],rim[k],broken[k],broken[i],GRANITE,.86+.096*cos(i*.89))
    m.rect(broken[i],broken[k],footing[k],footing[i],GRANITE,.71+.081*cos(i*.95))
  }
}
function perch(axis,radii,x,side){
  for(let i=1;i<axis.length;i++){
    const a=axis[i-1],b=axis[i]
    if(x<min(a[0],b[0])||x>max(a[0],b[0]))continue
    const t=(x-a[0])/(b[0]-a[0]),r=mix(radii[i-1],radii[i],t)
    return [x,mix(a[1],b[1],t)+r*.68,mix(a[2],b[2],t)+clamp(side,-r*.32,r*.32)]
  }
  return axis[0]
}
function sights(m,base,yakusugi,named) {
  const here=z=>z>=base&&z<base+SPAN
  if(here(8)){
    const z=8,d=3.1
    cedar(m,[path(z)+d,surface(d,z),z],1.17,19,true)
  }
  if(here(162)&&yakusugi)m.append(placeYakusugi(yakusugi,0,groundY))
  else if(here(162)){
    const z=162,p=[path(z),floor(z),z],left=shift(p,-2,0,0),right=shift(p,2.2,0,0)
    cedar(m,onGround(left),1.05,21,true)
    const arch=[onGround(left,-.48),shift(left,.2,2.3,0),shift(p,-.56,3.32,0),
      shift(p,.58,3.22,0),shift(right,-.58,2,0),onGround(right,-.43)]
    const widths=[1.04,.64,.69,.52,.57,.95]
    m.tube(arch,widths,LOG,11)
    for(let j=0;j<11;j++){
      const x=p[0]+m.R()*2.2-1,side=-.35+m.R()*.67
      fern(m,perch(arch,widths,x,side),.32+m.R()*.43)
    }
  }
  if(here(222))hutGeometry(m,{path,floor,groundY})
  if(here(243)&&yakusugi)m.append(placeYakusugi(yakusugi,1,groundY))
  else if(here(243)){
    const z=244,d=-2.98,p=[path(z)+d,surface(d,z),z]
    cedar(m,p,1.42,22,true)
    const R=m.R,hub=shift(p,.2,12.4,.4)
    // Additional vertical leaders around a broken central crown.
    for(let j=0;j<7;j++){
      const a=TAU*j/7,k=1.23+R()*1.22,top=10.6+R()*4.8
      const q=ring(hub,a,k*.42,.77+R()),r=ring(q,a,k*.78,top*.52),tip=ring(r,a,k*.37,top*.52)
      m.tube([hub,q,r,tip],[.46,.36,.23,.045],BARK,9,.86+R()*.25)
      for(let i=0;i<6;i++)m.spray(ring(r,a,.8+i*.21,1.13*i),
        a+i*2.4,2.2+R()*1.35,2.04+R()*.67,.32+R()*1.34,i%2?LEAF:NEEDLE,1.06)
    }
    for(let j=0;j<9;j++){
      const a=TAU*R(),q=ring(p,a,1.9+R()*1.45,.1)
      const d=q[0]-path(q[2]);if(abs(d)>1.1)fern(m,[q[0],groundY(q[0],q[2])-.025,q[2]],.54+R()*.64)
    }
  }
  if(here(285)){
    const R=m.R
    for(let i=0;i<24;i++){
      const z=286+R()*13,d=-2.58-R()**1.5*5.36,point=[path(z)+d,surface(d,z),z]
      const k=.31+R()*.88
      if(i%2===0){
        m.rock(shift(point,0,-.26*k,0),k,k*(.55+R()*.75),k*.92,ROCK,.86+R()*.32,11,.81,'rockbank')
        mossMat(m,shift(point,0,-.02,0),k*.91,k*.7,1.13,i%4===0)
      }
      fern(m,onGround(point,-.025),.3+R()*.69)
    }
    // An old cedar has settled between two banks of boulders; the broken
    // near end, live ferns and moss islands are deliberately not symmetric.
    const a0=(d,z,y)=>[path(z)+d,surface(d,z)+y,z]
    const axis=[a0(-3.05,286.93,.46),a0(-3.7,287.84,.62),a0(-4.15,289.26,.51),
      a0(-3.64,290.72,.52),a0(-3.28,292.71,.44),a0(-2.54,294.87,.22)]
    const sizes=[.68,.72,.62,.55,.49,.29]
    const logIndex=m.n
    m.tube(axis,sizes,LOG,16,.92,1)
    const loft=17
    packNurseShelves(m,logIndex,loft,STRIDE,groundY)
    const photos=[[(.03),(.16)], [.49,.72],[.81,.46]]
    for(let i=0;i<axis.length-1;i++){
      for(let j=0;j<loft-1;j++){
        const pa=(logIndex+i*loft+j)*STRIDE,qa=pa+STRIDE*loft,ra=qa+STRIDE
        if(m.v[pa+4]<.04||sin(i*1.7+j*.94)>.79)continue
        for(const [f,g] of photos){
          const at=[0,1,2].map(k=>(1-f)*m.v[pa+k]+f*mix(m.v[qa+k],m.v[ra+k],g))
          const N=unit(...[3,4,5].map(k=>(1-f)*m.v[pa+k]+f*mix(m.v[qa+k],m.v[ra+k],g)))
          const size=(.057+R()**1.58*.18)*(1.+.21*sin(i+j))
          m.tuft(shift(at,N[0]*.012,N[1]*.012,N[2]*.012),N,size,.65+.33*R(),Math.round(R()*823641))
        }
      }
    }
    const p=axis[0],forward=unit(...sub(axis[1],p)),side=cross(up,forward),crown=cross(forward,side)
    const around=(a,r,slide)=>p.map((v,j)=>v+r*(cos(a)*side[j]+sin(a)*crown[j])+forward[j]*slide)
    const center=around(0,.0,.041),cut=sizes[0]*.96
    for(let i=0;i<21;i++){
      const a=TAU*i/21,b=TAU*(i+1)/21
      const ra=cut*(.88+.105*cos(5*a)),rb=cut*(.88+.105*cos(5*b))
      const split=.042*sin(a*11+2)+.14*R()**2
      const l=around(a,ra,-split),r=around(b,rb,.04*sin(b*11))
      const curl=around(a+.08,ra*(.88+.20*R()),-split-.10-R()*.27)
      const mid=around(a+.07,ra*(.40+.17*R()),.04*sin(a*4))
      m.rect(center,l,mid,r,SPLINTER,.57+.29*R())
      if(i%4!==0)m.rect(l,r,curl,mid,SPLINTER,.70+.20*R())
      if(sin(a)>.19&&i%2===0)m.tuft(l,unit(...sub(l,center)),.115,.83+i/70,435+i*743)
    }
    // Small leaflets sometimes take hold in the moist wooden cavity.
    // Keep the charcoal split visible through the unequal clumps.
    for(let j=0;j<12;j++){
      const a=.27+j*2.39,pos=around(a,cut*(.27+.22*R()),-.023-R()*.032)
      const t=.033+.09*R()
      leafBlade(m,pos,a*.67,t,t*(.23+.17*R()),t*.33,FROND,.65+.43*R(),-.3)
    }
    // Broken branch, a narrow dark hollow beneath, and epiphytes on the
    // protected log seam, with space between the fern silhouettes.
    const stump=axis[2],branch=shift(stump,-.73,.35,.2)
    m.tube([stump,branch,shift(branch,-.63,.25,-.28)],[.24,.17,.072],ROOT,9,.83,.68)
    m.rock(shift(axis[1],.52,-.26,.02),.68,.49,.79,ROCK,.81,11,1.18)
    m.rock(shift(axis[4],-.31,-.18,-.16),.82,.51,.69,ROCK,.78,10,.94)
    for(let k=1;k<axis.length;k++){
      const at=shift(axis[k],k%2?.12:-.24,sizes[k]*.82,-.065)
      fernShape(m,at,.58+R()*.43,k<=2,.81+.18*R())
      if(k%2){
        const p=shift(at,-.37,-.17,.17),size=.32+R()*.31
        // For the two large fronds framing the boulder, trace the visible
        // wood/rock mesh. A root without a solved contact stays as before.
        const seat=m.nativeFlora?m.solidAt(p,max(0,m.m-24000)-(max(0,m.m-24000)%3)):null
        fern(m,p,size,FERN,seat)
      }
    }
    for(let i=0;i<4;i++){
      const z=287.23+i*1.07,d=-2.15-i*.23
      litterPile(m,a0(d,z,0),.23+.08*R(),11)
    }
  }
  if(here(296.6)){
    oldGrowth(m,-5.77,296.6,15.7,-.90)
    oldGrowth(m,6.44,304.1,18.9,.43)
  }
  if(here(295)){
    const z=295,p=[path(z)+3.6,surface(3.6,z),z]
    cedar(m,p,1.43,23,true)
    const branch=[shift(p,0,5,.3),shift(p,-3,4.4,-.7),shift(p,-6.1,4.51,-.1),shift(p,-9.8,5.8,-1.1)]
    const widths=[.52,.31,.22,.09]
    m.tube(branch,widths,LOG,8)
    for(let j=0;j<17;j++){
      const x=p[0]-m.R()*6,side=m.R()-.95
      fern(m,perch(branch,widths,x,side),.45)
    }
  }
  if(here(356)&&named){
    for(const i of [0,1])m.append(placeNamedTree(named,i,groundY))
    namedTreePlaque(m,353.98,-2.04,67,groundY)
  }else if(here(356)){
    // A quieter second cedar glade after the moss courtyard; different
    // trunk silhouettes hint at the big trees before the saddle.
    const z=357,d=-2.53,other=2.86
    const a=[path(z)+d,surface(d,z),z]
    const b=[path(z+4)+other,surface(other,z+4),z+4]
    cedar(m,a,.98,23.4,true);cedar(m,b,1.17,20.4,true)
    for(let j=0;j<22;j++){
      const t=m.R(),q=m.R()*2+.16
      const s=j%2?-1:1,e=s*(1.48+.41*q)
      const pz=z-2+t*9
      const at=[path(pz)+e,surface(e,pz)-.03,pz]
      if(j%6===0)fernShape(m,at,.35+q*.17,false,.85)
      else fern(m,at,.21+q*.16)
    }
  }
  if(here(390)&&named){
    m.append(placeNamedTree(named,2,groundY))
    namedTreePlaque(m,387.83,2.07,68,groundY)
  }
  if(here(414)){
    rootedSaddle(m,{path,floor,groundY,limit,random,cedar,fern})
    saddleRestDressing(m,{path,floor,groundY,limit,random})
    const p=[path(420)-1.86,floor(420),420]
    // Panels lap the near face of the planted post, not its centre.
    // Post front is at z-.080; panel back at z-.074 retains solid contact.
    const panelDepth=-.134,letterDepth=panelDepth-.064
    m.box(shift(p,.24,1.46,panelDepth),1.18,.3,.12,WOOD)
    m.box(shift(p,-.14,1.12,panelDepth),1,.23,.12,WOOD)
    const face=(dx,y,w,h,s)=>m.rect(
      shift(p,dx-w,y+h,letterDepth),shift(p,dx+w,y+h,letterDepth),
      shift(p,dx+w,y-h,letterDepth),shift(p,dx-w,y-h,letterDepth),SIGN,s)
    face(.24,1.46,.54,.125,1);face(-.14,1.12,.43,.096,.6)
  }
  if(here(END)){
    const h=floor(END),R=m.R
    const before=m.m
    graniteShelf(m,h)
    const last=m.m
    const shelfTop=bedSamples(m,before,last,k=>k===GRANITE,END-5,END+5)
    summitShoulder(m,{floor,groundY,END,shelfTop})
    // A weathered, continuous granite lip, with a few partly buried flakes
    // at its shoulders rather than a regular ring of detached pinnacles.
    for(const [x,d,rx,rz] of [[-4.8,-.61,1.32,1.38],[-3.46,1.06,.85,.72],
      [4.93,1.18,.64,.57],[4.65,-2.35,.94,1.54],[1.9,-2.6,1.12,.62]]){
      m.rock([x,h-.94-R()*.45,END+d],rx,.41+.29*R(),rz,TALUS,.80+.11*R(),13)
    }
    for(let s of [-1,1])for(let i=0;i<60;i++){
      const z=END-11+14*R(),d=s*(2.7+R()*2.5)
      if(z>END-2.9&&abs(d)<4.8)continue
      const size=.59+R()*.51
      if(i%4===0)fern(m,[path(z)+d,groundY(path(z)+d,z),z],size*.64,BUSH)
      else for(let q=0;q<22;q++)R() // keep random geometry beyond this patch
    }
    summitHeath(m,{path,groundY,shelfTop,END,random})
    summitChips(m,{path,limit,groundY,shelfTop,random})
    // The near forested shoulder falls diagonally away along the left.
    // Crown volume, dead snags and a fine boundary against pale granite.
    for(let i=0;i<81;i++){
      const z=END+1.42+R()**1.22*26.9,d=-5.53-.31*(z-END)-R()**1.41*12.2
      if(z<END+3.1&&d> -5.6)continue
      const root=[path(z)+d,surface(d,z)-.08,z]
      const size=(.53+R()**1.3*1.32)*(1+.037*max(0,z-END))
      summitCrown(m,root,size,i%4===0||z<END+8&&i%2===0)
    }
    summitRemnants(m,{path,groundY})
    // Preserve all other authored/random summit placements after the new
    // stems. The previous two snags consumed nine tube phase values.
    for(let i=0;i<9;i++)R()
    for(let k=0;k<43;k++){
      const z=END+1+R()**1.41*20.4,d=-4.4-R()**1.2*13.2
      const p=[path(z)+d,surface(d,z)-.08,z]
      fern(m,p,.61+R()*.77,BUSH)
      if(k===12&&z>END+4&&d<-11){
        const q=shift(p,-.39,2.68,.16),tip=shift(q,.34,2.68+R()*.7,-.19)
        m.tube([p,q,tip],[.31,.175,.038],SNAG,8,.72+R()*.27)
        for(let j=0;j<3;j++){
          const a=R()*TAU,start=shift(q,0,.48+j*.59,0)
          m.tube([start,ring(start,a,.61+j*.17,.19),ring(start,a+.11,1.06+j*.2,.49)],
            [.091,.048,.009],SNAG,6,.90)
        }
      }
    }
  }
}
export function chunk(i,nativeFlora=null,yakusugi=null,named=null,branchOrigin=nearBranchOrigin,entryCliff=null) {
  const m=new Mesh(121031+i*11593),base=SPAN*i
  m.branchOrigin=branchOrigin
  m.stems=[]
  const useNative=Array.isArray(nativeFlora)&&(bedding(base+.001)||bedding(base+SPAN-.001)||bedding(base+SPAN*.5))
  m.nativeFlora=useNative?nativeFlora:null
  terrain(m,base)
  if(base<END){
    footway(m,base)
    stoneWalk(m,base,SPAN,{path,floor,groundY,wetBank})
    packKuguriTimbers(m,base,SPAN,{path,floor,groundY})
    treadRoots(m,base,SPAN,{groundY,random},wetBank)

    roughClimb(m,base)
    scrambleRibs(m,base,SPAN,{path,floor,limit,groundY,random})
    forest(m,base)
    litter(m,base)
    packGroveLeafPockets(m,base,SPAN,{path,limit,groundY,wetBank,random})
    packWornLitter(m,base,SPAN,{path,limit,groundY,wetBank,random})
    waterways(m,base)
    shelterSprigs(m,base)
    dressFordBank(m,base,SPAN,{path,groundY,wetBank,random})
    mossSeep(m,base,SPAN,{path,groundY,random})
  }
  sights(m,base,yakusugi,named)
  arrivalGarden(m,base,SPAN,{groundY,wetBank,random})
  paintAncientGrove(m,base,{path,floor,limit,groundY,random,fern,nativeFlora:useNative})
  packEntryBluffs(m,base,SPAN,{path,groundY,wetBank,random})
  hiryuWallPlates(m,base,SPAN,{path,groundY,stream})
  packCreekGarden(m,base,SPAN,{path,limit,groundY,wetBank,random})
  packEntryBankPlants(m,base,SPAN,{path,limit,groundY,wetBank})
  packEpiphyteFerns(m,base,SPAN,{path,limit,groundY,wetBank,random})
  // The entry rain feeder must sample the complete bank, including the
  // separately authored outer cliff; this was previously merged too late.
  if(entryCliff&&base===0)m.append(entryCliff)
  packEntryRaincourse(m,base,SPAN,{path,groundY,stream})
  return {...m.pack(),stems:m.stems}
}

// Shifted, folded crests in all directions, rather than a flat panorama.
function hash(x,y) {
  let h=Math.imul(79847,x)^Math.imul(234791,y)
  h=Math.imul(h^(h>>>15),0x45d9f3b)
  return ((h^(h>>>13))>>>0)/4294967296
}
function noise(x,y){
  const u=Math.floor(x),v=Math.floor(y),a=smooth(0,1,x-u),b=smooth(0,1,y-v)
  return mix(mix(hash(u,v),hash(u+1,v),a),mix(hash(u,v+1),hash(u+1,v+1),a),b)
}
// Compact, invented elevation/curvature for the distant Anbo basin. Unlike
// the crossing, this strand exists only in the backdrop, never on the walk.
const anboCenter=z=>13.6+21*sin(z*.017+1.6)+8.5*sin(z*.055+.13)+.097*(z-201)
const anboElevation=z=>-36-.065*(z-115)+2.7*sin(.025*(z-70))
export function landscape(){
  const m=new Mesh(529,153000),slices=600,rows=39
  const layers=[
    [43,-31,17,.62], [116,-34,35,.98], [291,-14,66,1.0],
    [635,36,99,1.38], [1020,89,107,1.24], [1750,94,148,1.37]
  ]
  for(let k=0;k<layers.length;k++){
    const [radius,h,depth,size]=layers[k],offset=k*4.81
    const points=[]
    for(let j=0;j<=rows;j++){
      const list=[]
      for(let i=0;i<slices;i++){
        const a=i*TAU/slices,dx=sin(a),dz=cos(a)
        const peak=a=>Math.exp(-a*a)
        const front=Math.atan2(dx,dz)
        const t=j/rows
        const fold=.32*sin(5*a+offset)+.25*sin(13*a-offset*.48)+.07*sin(22*a+offset)
        const rise = k===3
          ? 1.13*peak((front-.145)/.245)+.3*peak((front+.51)/.35)
          : k===2 ? .22+abs(dx)*.8 : k<2 ? abs(dx)*1.3-.25 : .44
        const r=radius*(.35+t*.96+fold*.23)
        let x=r*dx,z=r*dz
        const channel=sin(4*a-offset)*.12
        const tt=t-.69-.08*sin(3*a+offset)-.039*sin(9*a-offset)
        let detail=0
        for(let b=1;b<=32;b*=2){
          const stream=.4-abs(noise((x/radius*6+offset+tt*.7)*b,z/radius*7*b)-.5)
          const ridge=.32-abs(noise((a*6.1-tt*1.9+channel+offset)*b,t*2.6*b)-.5)
          detail+=(stream*.36+ridge*.29)/pow(b,.79)
        }
        const shape=h+depth*(rise+fold*.48+detail-size*2.27*abs(tt))
        const low=-(.48*radius+38)
        let y=mix(low,shape,smooth(0,.55,t)*(1-smooth(.78,1,t)))
        if(k<4&&z>49&&z<406){
          const d=abs(x-anboCenter(z))
          const channel=band(49,71,343,406,z)*(1-smooth(6.3,65+z*.091,d))
          const riverbed=anboElevation(z)-.51+max(0,d-3.9)*(.61+.4*fold)
          y=mix(y,mix(riverbed,min(y+6,riverbed),smooth(12,60,d)),channel)
        }
        list.push([x,y,z+END])
      }
      points.push(list)
    }
    for(let j=0;j<=rows;j++)for(let i=0;i<slices;i++){
      const q=(i+1)%slices,r=(i+slices-1)%slices
      const tangent=sub(points[j][q],points[j][r])
      const radial=sub(points[min(rows,j+1)][i],points[max(0,j-1)][i])
      const n=cross(radial,tangent)
      const a=m.point(points[j][i],n,RIDGE,1,k,i/slices)
      if(j){const b=i===slices-1?a-i:a+1;m.cell(a-slices,b-slices,b,a)}
    }
  }
  for(let i=0;i<=174;i++){
    const a=i/174,z=68+a*280,x=anboCenter(z),bend=(anboCenter(z+.29)-anboCenter(z-.29))/.58
    const y=anboElevation(z)+.13+min(a,1-a)*.23
    const wet=(.43+.13*sin(z*.135)+.14*cos(z*.061))*band(.23,.36,.88,1,a)
    const width=wet*(.20+.80*(1-band(.46,.51,.57,.63,a)))
    const r=m.n
    for(const j of [-1,1])m.point([x+j*width,y,END+z-j*bend*width],up,ANBO,1,j,a)
    if(i)m.cell(r-2,r-1,r+1,r)
  }
  return m.pack()
}

// Only these short sections carry foot-level geometry. The renderer blends
// their outer edge into the main landscape, and renders less on touch screens.
export function detailWindow(z,low=false){
  const i=Math.floor(z/DETAIL_SPAN),radius=low?1:2
  return Array.from({length:radius*2+1},(_,n)=>i+n-radius)
    .filter(k=>k>=-2&&k<=Math.floor(END/DETAIL_SPAN))
}
function leafBlade(m,p,a,length,width,rise,kind,l,roll=0){
  if(kind===FROND&&(m.closePinnaCount||0)<190&&closePinnaSite(p,length,width,path,wetBank)){
    packClosePinna(m,p,a,length,width,rise,l,roll)
    m.closePinnaCount=(m.closePinnaCount||0)+1
    return
  }
  const tip=ring(p,a,length,rise)
  const mid=ring(p,a,length*.56,rise*.56+.066*length)
  const b=ring(mid,a+PI/2,width,width*roll)
  const c=ring(mid,a-PI/2,width*.86,-width*roll)
  m.rect(p,b,tip,mid,kind,l)
  m.rect(p,mid,tip,c,kind,l*.84)
}
function fernShape(m,p,size,density,shade){
  const R=m.R,base=TAU*R(),selector=R(),type=selector<.28?1:selector>.83?2:0,count=density?7:5
  for(let j=0;j<count;j++){
    const a=base+2.38*j+R()*.3,l=size*(.5+R()*.6)
    const r=(type===1?.2:.42)+R()*.47
    const f=u=>ring(p,a,u*l,l*(sin(u*PI*(type===2?.69:.91))*r+u*(type===2?.48:.14)))
    const slots=type===1?(density?7:5):(density?10:7)
    if((m.closeFernStalks||0)<55&&closeStalkSite(p,size,path,wetBank)){
      const good=closeStalkKnots(f,slots,size)
      m.tube(good.points,good.radii,51,4,shade*1.05)
      m.closeFernStalks=(m.closeFernStalks||0)+1
    }else{
      const stems=[f(0),f(.28),f(.66),f(1)]
      m.tube(stems,[.012,.009,.006,.002].map(k=>k*size),FROND,3,shade*1.13)
    }
    for(let k=1;k<=slots;k++){
      const t=k/(slots+1)
      const at=f(t),span=l*max(.020,((type===1?.23:.14)+.08*sin(t*PI))*(1-t*.61))
      for(let s of [-1,1]){
        const dir=a+s*(.88+(1-t)*.43)
        const w=span*(.67+.45*R()),h=w*(.52-.56*t)
        const wide=type===1?(.26+.16*R()):(.105+.10*R())
        leafBlade(m,at,dir,w,w*wide,h,FROND,
          shade*(.79+.34*R())*(type===1?1.01:.94),.58*Math.sin(t*TAU+s))
        if(density&&type!==1&&k<7&&R()<.52){
          const q=ring(at,dir,w*.39,h*.82)
          leafBlade(m,q,dir-s*.8,w*.37,w*.075,w*.06,FROND,shade*.82)
        }
      }
    }
    leafBlade(m,f(.84),a,l*.19,l*.04,.035,FROND,shade*1.15)
  }
}
function mossMat(m,p,rx,rz,strength,rich){
  const R=m.R,n=rich?12:7
  for(let j=0;j<n;j++){
    const a=TAU*R(),r=R()**.74
    const q=shift(p,rx*cos(a)*r,0,rz*sin(a)*r)
    const d=q[0]-path(q[2])
    const s=(.045+R()**1.46*.16)*strength
    // Preserve the earlier waterfall and its independently verified
    // wall contact. This edit is for the visible old-growth grove.
    if(climbMossMatSite(q[2],d,s)&&!wetBank(d,q[2],.30)&&(m.climbMossMatCount||0)<28){
      // Consume the same original rock's random sequence, then replace
      // its low-sided cube-like visible mass with the actual slope mat.
      q[1]=groundY(q[0],q[2])+s*.04
      const ry=s*(.31+R()*.54),rockRz=s*(.7+R()*.52),tone=.74+.54*R(),before=m.n,faces=m.m
      m.rock(q,s,ry,rockRz,MOSS,tone,5)
      m.n=before;m.m=faces
      const crown=packClimbMossMat(m,q,s,ry,rockRz,tone,a,groundY)
      const plant=[q[0],crown,q[2]]
      if(rich&&j%3===0)m.tuft(plant,up,s*.44,.76+.58*R(),Math.floor(R()*11243731))
      if(rich&&j%3===0)leafBlade(m,plant,a+.7,s*1.15,s*.17,s*.62,MOSS,1.14)
      m.climbMossMatCount=(m.climbMossMatCount||0)+1
      continue
    }
    if((q[2]<213||q[2]>321)&&!slopeMossSite(q,s,path,groundY)){
      q[1]=surface(d,q[2])+s*.04
      m.rock(q,s,s*(.31+R()*.54),s*(.7+R()*.52),MOSS,.74+.54*R(),5)
      if(rich&&j%3===0)m.tuft(shift(q,0,s*.57,0),up,s*.44,.76+.58*R(),Math.floor(R()*11243731))
      if(rich&&j%3===0){
        const plant=shift(q,0,s*.51,0)
        leafBlade(m,plant,a+.7,s*1.15,s*.17,s*.62,MOSS,1.14)
      }
      continue
    }
    q[1]=groundY(q[0],q[2])+s*.04
    const ry=s*(.31+R()*.54),rockRz=s*(.7+R()*.52),tone=.74+.54*R(),start=m.n
    const center=m.rock(q,s,ry,rockRz,MOSS,tone,5)
    const fitted=conformMossCushion(m,start,m.n,q,s,ry,rockRz,groundY)
    const crown=mix(center+ry*.67,groundY(q[0],q[2])+ry*.53,fitted)
    const plant=[q[0],crown,q[2]]
    if(rich&&j%3===0)m.tuft(plant,up,s*.44,.76+.58*R(),Math.floor(R()*11243731))
    if(rich&&j%3===0){
      leafBlade(m,plant,a+.7,s*1.15,s*.17,s*.62,MOSS,1.14)
    }
  }
}
function litterPile(m,p,radius,count){
  const R=m.R
  for(let j=0;j<count;j++){
    const a=R()*TAU,r=R()**1.04*radius
    const q=ring(p,a,r,.023),d=q[0]-path(q[2])
    q[1]=surface(d,q[2])+.023+R()*.016
    const l=.04+.129*R()**1.6,w=l*(.14+.2*R())
    const heading=a+3*R(),lift=.009+R()*.016,tint=R(),curl=R()-.5
    if(q[2]>273&&q[2]<319){
      if(j%3!==1)packTreadLeaf(m,q[0],q[2],heading,l*.94,tint,groundY)
    }else if(!boardwalkAt(q[2])&&j%4!==1){
      packTreadLeaf(m,q[0],q[2],heading,l*1.10,tint,groundY,
        (x,z)=>z>17&&!boardwalkAt(z)&&!wetBank(x-path(z),z,.09))
    }
  }
}
function wetWood(m,z,low){
  const R=m.R,suspension=z>52,width=suspension?1.46:1.83,height=floor(z)
  const center=path(z)
  const material=suspension?FIXING:PEBBLE
  for(const s of [-1,1]){
    const d=s*(width*.33+R()*.033)
    const radius=.025+.008*R(),n=m.n,faces=m.m
    // Preserve the legacy RNG consumed by the old rock-shaped fitting.
    m.rock([center+d,height-.004,z],radius,.012,.021,FIXING,1.1,6)
    m.n=n;m.m=faces
    packDeckFastener(m,[center+d,boardTopForFastener(z,d,suspension,floor),z],radius*.84,suspension,z*.71+s*.82)
    if(z%(suspension?1:2)===0){
      const p=[center+s*(width*.5-.037),height,z]
      if(!suspension){
        for(let j=0;j<(low?3:5);j++){
          const u=.34+j*.115+R()*.09,q=shift(p,-s*.048,u,(R()-.5)*.047)
          m.rock(q,.019+R()*.027,.032+R()*.039,.028,MOSS,.82+.3*R(),6,0,'attached')
        }
        m.box(shift(p,-s*.015,1.016,0),.151,.046,.147,22,.72,R()*.06)
      }else{
        const n=m.n,face=m.m
        for(const h of [.49,1.002]){
          m.box(shift(p,0,h,0),.087,.099,.098,material,1.08)
          m.rock(shift(p,-s*.048,h,0),.017,.026,.024,FIXING,.78,5)
        }
        // Consume the established RNG sequence but only keep the old
        // dressing at the terminals; the real collar owns interior posts.
        if(z>55&&z<89){m.n=n;m.m=face}
      }
    }
  }
  if(R()<.42 && !suspension){
    const p=[center+(R()-.5)*1.4,height+.008,z+.09]
    leafBlade(m,p,R()*TAU,.11+R()*.1,.028,.021,DRY_LEAF,.83+.3*R())
  }
}
export function closeDetail(tile,low=false,nativeFlora=null){
  const useNative=Array.isArray(nativeFlora)
  const m=new Mesh(928316+tile*10861,low?4500:12000),R=m.R
  const base=tile*DETAIL_SPAN,rich=!low
  const byTrail=(d,z,y=0)=>onGround([path(z)+d,0,z],y)
  // Different from scatter: several surface scales in habitat patches, with
  // open pockets between them and towards the walking line.
  for(let i=0;i<(rich?85:49);i++){
    const z=base+(i+R())*DETAIL_SPAN/(rich?85:49)
    const garden=band(241,275,382,403,z)
    const bridge=band(49,55,89,97,z)
    const edge=smooth(531,548,z)
    const s=R()>.5?1:-1,d=s*(1.10+R()**1.9*(rich?7:5.35))
    const habitat=.53+.27*sin(z*.73+s*4.16)+.16*cos(d*1.8+z*.27)
    if(edge>.78){
      if(i%4===0&&abs(d)>2.6){
        const h=floor(z)
        const top=min(h+.01,surface(d,z))
        const size=.19+R()**1.55*.55
        m.rock([path(z)+d,top-.135,z],size,.17+R()*.16,size*1.44,TALUS,.78+R()*.28,11)
        if(z<=END&&abs(d)>3.25&&R()<.65)fernShape(m,byTrail(d,z,-.025),.37+R()*.44,false,.86)
      }else if(i%3===1&&z<END&&abs(d)<2.8){
        const a=.075+R()*.2
        m.rock(byTrail(d,z,-.038),a,.045+R()*.035,a*1.2,TALUS,1+R()*.3,7)
      }
      continue
    }
    if(z>55&&z<89&&abs(d)<2.7)continue
    if(z>212&&z<231&&d>0&&abs(d)<10)continue
    if(z>400&&z<424&&abs(d)>3.1&&R()<.68)continue
    const nearRiver=wetBank(d,z,.25)
    const touchRock= i%5===1 || nearRiver
    if(touchRock&&(!nearRiver||bridge<.78)){
      const a=.038+R()**2*.27
      const p=byTrail(d,z,a*.08)
      const ry=a*(.42+R()*.66),rz=a*(.64+R()*.72),shade=.78+R()*.39,v=m.n,faces=m.m
      m.rock(p,a,ry,rz,PEBBLE,shade,rich?7:6)
      const contact=hiryuWallPebble(p,a,rz,groundY,stream(z).h)
      if(contact==='omit'){m.n=v;m.m=faces}
      else if(contact==='seat')for(let j=v*STRIDE;j<m.n*STRIDE;j+=STRIDE){
        const q=m.v.subarray(j,j+3)
        m.v[j+1]=seatWallPebble(q,m.v[j+9],a,groundY)
      }
    }
    if(nearRiver)continue
    if(habitat+.245*garden>.605&&abs(d)>1.43&&i%2===0){
      const p=byTrail(d,z)
      mossMat(m,p,.34+R()*.57,.19+R()*.49,.79+R()*.59,rich&&abs(d)<3.37)
    }
    if(z>17&&bridge<.4&&i%4===0&&habitat>.51){
      const d0=s*(limit(z)+.13+R()*.63)
      litterPile(m,byTrail(d0,z),.17+R()*.30,rich?11:5)
    }
    if(abs(d)>1.54&&i%(rich?7:11)===2&&habitat+.36*garden>.47){
      const p=byTrail(d,z,-.04)
      const size=(.39+R()**1.3*.72)*(1+.21*garden)
      const hidden=useNative&&reservesFlora(d,z),verts=m.n,faces=m.m
      const graft=!hidden&&useNative&&m.planted<(low?3:5)&&size>.49&&
        packBeddedFlora(nativeFlora,p,size,TAU*Math.abs(sin(z*2.3+d)),false,groundY)
      fernShape(m,p,size,rich&&abs(d)<3.8,.76+.42*R())
      if(rich&&abs(d)<2.9&&R()<.46)
        fernShape(m,byTrail(d+s*.38,z+.34),size*.66,false,1.09)
      // Keep the seeded neighbours identical while handing this patch
      // to the close Blender mesh. Distant plants stay inexpensive.
      if(hidden||graft){m.n=verts;m.m=faces}
      if(graft){m.append(graft);m.planted++}
    }
    if(z>92&&z<527&&i%12===3&&abs(d)>1.42&&abs(d)<4.5){
      // Broken twigs that lie across moss seams and follow the trail grade.
      const a=TAU*R(),p=byTrail(d,z,.078),k=.46+.97*R()
      let q=ring(p,a,k,.05),r=ring(p,a+.32,k*.43,.066)
      const conform=x=>{
        const w=x[0]-path(x[2])
        x[1]=(x[2]>150?groundY(x[0],x[2]):surface(w,x[2]))+.04
        if(abs(w)<limit(x[2]))x[1]=min(x[1],floor(x[2])+.02)
        return x
      }
      if(z>150){
        const twig=seatFallenTwig([p,r,q],{groundY,path,floor,limit})
        m.tube(twig.points,twig.radii,LOG,5,.69)
      }else m.tube([p,conform(r),conform(q)],[.065,.042,.01],PEBBLE,5,.75)
    }
  }
  for(let i=0;i<DETAIL_SPAN*(rich?4:2);i++){
    const z=base+i*(rich?.25:.5)
    if(z>=-5&&z<17||z>=55&&z<=89)wetWood(m,z,low)
  }
  packTreadGravel(m,base,DETAIL_SPAN,{random,path,limit,floor,groundY,wetBank},low)
  return m.pack()
}
