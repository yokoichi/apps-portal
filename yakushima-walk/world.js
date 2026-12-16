// A seeded strip of forest at a time. Each mesh stores P.xyz, N.xyz,
// material, baked light, u, v; the GPU shades them in a single draw.
import {END, path, floor, limit, clamp, mix, band, smooth} from './trail.js?v=4'
export const SPAN = 24, DETAIL_SPAN = 10, STRIDE = 10
const {sin, cos, abs, pow, max, min, hypot, PI} = Math
const TAU = 2*PI
const SOIL=0, ROCK=1, BARK=2, WOOD=3, WATER=4, FERN=5, LEAF=6, CABLE=7,
  STEP=8, RIDGE=9, GRANITE=10, ROOF=11, WALL=12, BUSH=13, LOG=14, WINDOW=15, SIGN=16, LITTER=17,
  MOSS=18, FROND=19, PEBBLE=20, DRY_LEAF=21, FIXING=22, TALUS=23, FALL=24, NEEDLE=25, WET_STONE=26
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

class Mesh {
  constructor(seed,capacity=48000) {
    this.R=random(seed)
    this.v=new Float32Array(capacity*STRIDE)
    this.f=new Uint32Array(capacity*5)
    this.n=this.m=0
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
  tube(points,radii,kind,sides=6,shade=1) {
    let axis,run=0
    const offset=this.R()*11,fluted=kind===BARK||kind===LOG
    for(let k=0;k<points.length;k++){
      const end=points[min(k+1,points.length-1)],start=points[max(k-1,0)]
      const tangent=unit(...sub(end,start))
      if(!axis)axis=abs(tangent[1])>.88?across:up
      const B=cross(tangent,axis)
      axis=cross(B,tangent)
      if(k)run+=hypot(...sub(points[k],points[k-1]))
      const base=this.n
      for(let i=0;i<sides;i++){
        const a=i*TAU/sides,ca=cos(a),sa=sin(a)
        const n=[0,1,2].map(j=>axis[j]*ca+B[j]*sa)
        const groove=fluted?1+.11*sin(i*12.2+offset)*cos(i*5.3)+.14*cos(i*3.14)/(k+1):1
        const r=radii[k]*groove
        this.point(shift(points[k],n[0]*r,n[1]*r,n[2]*r),n,kind,
          shade*groove*(k||!fluted?1:.57),offset+ca*radii[0],run)
        if(k){
          const p=base+i,q=base+(i+1)%sides
          this.cell(p-sides,q-sides,q,p)
        }
      }
    }
  }
  rock([x,y,z],rx,ry,rz,kind=ROCK,shade=1,detail=7) {
    const seed=this.R()*8,rough=kind===STEP?.14:.21
    const a0=this.R()*.72-.36
    const levels=detail>=10?7:detail>=7?5:3
    for(let k=0;k<=levels;k++){
      const angle=(k/levels-.5)*PI
      const f=sin(angle),width=pow(max(cos(angle),0),.65),base=this.n
      for(let i=0;i<detail;i++){
        const a=TAU*i/detail+a0,dx=cos(a),dz=sin(a)
        const t=width*(1+rough*(.6*sin(3*a+seed)+.5*cos(5*a-seed)+this.R()-.5))
        const j=t*(this.R()-.5)*rough
        const vertical=Math.sign(f)*pow(abs(f),.69)+j
        const top=kind===STEP?Math.max(0,vertical-.56)*.6:0
        const p=[x+rx*t*dx,y+ry*(vertical-top+.13*cos(seed)*t*dx),
          z+rz*t*dz+rx*t*dx*a0]
        const n=unit((width*dx+j)/rx,(f+j)/ry,(width*dz-j)/rz)
        this.point(p,n,kind,shade*(.70+.3*f),seed,f)
        if(k){const p=base+i,q=base+(i+1)%detail;this.cell(p-detail,q-detail,q,p)}
      }
    }
  }
  // Curved leaf cards. Alpha masks are hand drawn at startup in renderer.js.
  spray(p,angle,length,width,rise,kind,shade,bend=0) {
    const x=cos(angle),z=sin(angle),segments=bend?3:2
    const tilt=.36*sin(p[0]*3.5+p[1]*1.55+angle*5.7)
    for(let k=0;k<=segments;k++){
      const f=k/segments,mid=shift(p,x*length*f,rise*f+bend*sin(f*PI),z*length*f)
      const n=unit(-x*(rise+bend*PI*cos(f*PI)),length,-z*(rise+bend*PI*cos(f*PI)))
      const i=this.n
      for(let s of [-1,1]){
        const r=width*.5*s*(.24+.76*sin(f*2.98+.13))
        this.point(shift(mid,-z*r,tilt*r,x*r),n,kind,shade*(.7+f*.3),(s+1)*.5,f)
      }
      if(k)this.cell(i-2,i-1,i+1,i)
    }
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
  if(z<135){
    const r=stream(z)
    const gorge=1-smooth(r.width-.3,r.width+2.2,abs(d-r.x))
    const chasm=max(gorge*smooth(1,1.95,D),band(55,61,83,89,z)*.93)
    y=mix(y,r.h-.65+hill*.48,r.extent*chasm)
    y-=.43*band(-8,-5,15,18,z)*(1-smooth(1,1.8,D))
  }
  if(z>117&&z<151){
    const cut=ford(d)
    const inWater=1-smooth(cut.width*.68,cut.width+1.32,abs(z-cut.z))
    const riverbed=cut.h-.47+.12*sin(d*2.1+z*.92)+.1*hill
    y=mix(y,min(y,riverbed),inWater)
  }
  const clearing=band(271,288,311,325,z)*band(1.28,2.4,7.2,10.1,-d)
  y=mix(y,h+.17*hill-.38,clearing*.81)
  // Last rise is bare granite falling away into a deep valley.
  const edge=smooth(535,548,z)
  const brink=3.1-(d*d*.14)+.31*cos(d*1.5)
  const drop=max(0,z-END-brink)
  y=mix(y,h-.215-.15*D*.17+.09*hill-min(75,drop*2.9+max(0,D-3)*1.4),edge)
  const shoulder=band(544,553,566,579,z)*band(3.55,7.9,17,25,-d)
  const top=h-4.8-(z-END)*.21-max(0,-d-9)*.47+.49*hill
  y=mix(y,max(y,top),shoulder*.96)
  return y
}
function terrain(m,base) {
  const pos=[0,.48,.95,1.32,1.7,2.1,2.6,3.2,3.8,4.4,5.1,5.8,6.6,7.4,8.3,9.4,10.7,12.4,14.4,17,20,24,29,36,45]
  const x=pos.slice(1).reverse().map(d=>-d).concat(pos)
  for(let row=0;row<=48;row++){
    const z=base+.5*row,center=path(z),slope=(path(z+.1)-path(z-.1))*5
    for(let col=0;col<x.length;col++){
      const d=x[col],y=surface(d,z)
      const nx=surface(d-.12,z)-surface(d+.12,z)
      const nz=surface(d,z-.12)-surface(d,z+.12)-nx*slope
      const n=unit(nx,.24,nz)
      const i=m.point([center+d,y,z],n,SOIL,.92,d,0)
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

function waterways(m,base){
  const here=z=>z>=base&&z<base+SPAN
  const R=m.R
  if(here(37)){
    // Hiryu Otoshi is a sloping granite cascade, not a second bridge.
    for(let k=0;k<=42;k++){
      const t=k/42,crest=floor(36)-.98+4.83*t**1.76
      const z=37.4+t*9.8,center=path(z)+stream(z).x-1.15-3.78*t
      const size=.71+.35*(1-t)+.18*sin(t*12.8)
      for(let j=0;j<=15;j++){
        const d=(j/15-.5)*4.8
        const bank=smooth(.82,1.65,abs(d))*(.31+.61*sin(t*5.1+d*.7))
        const y=crest+.09*cos(t*23)-.115+.013*sin(d*18.4+t*43)+bank
        const q=m.point([center+d*size,y,z],unit(.11,1.,-.23-.49*t),WET_STONE,.85,0,0)
        if(k&&j)m.cell(q-17,q-16,q,q-1)
      }
    }
    for(let k=0;k<=48;k++){
      const t=k/48,crest=floor(36)-.98+4.83*t**1.76
      const z=37.4+t*9.8
      const center=path(z)+stream(z).x-1.15-3.78*t
      const size=.71+.35*(1-t)+.18*sin(t*12.8)
      for(let j=0;j<=12;j++){
        const u=j/6-1
        const x=center+size*u
        const y=crest+.09*cos(t*23)+.022*sin(u*39+t*78)+.084*u
        const q=m.point([x,y,z],unit(.11,1.,-.23-.49*t),FALL,.98,u,t*8.5)
        if(k&&j)m.cell(q-14,q-13,q,q-1)
      }
    }
    for(let i=0;i<9;i++){
      const t=.13+.73*R(),z=37.4+t*9.8
      const x=path(z)+stream(z).x-1.15-3.78*t
      const a=.30+R()*.48,d=(i%2?1:-1)*(1.32+a+R()*.81)
      m.rock([x+d,floor(36)-.98+4.83*t**1.76-.3+R()*.22,z],
        a,a*.73,1.14*a,WET_STONE,.86+.27*R(),9)
    }
  }
  if(!here(fordZ))return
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
  for(let i=0;i<46;i++){
    const d=(R()-.5)*38,p=ford(d),z=p.z+(R()-.5)*p.width*2.45
    const a=.17+R()**2.3*.92
    if(abs(d)<1.47)continue
    m.rock([path(z)+d,p.h-a*.39,z],a,a*(.6+R()*.82),a*(.65+.52*R()),WET_STONE,.79+R()*.39,10)
  }
  for(const s of [-1,1])for(let k=0;k<8;k++){
    const d=s*(.94+R()*2.6),river=ford(d),z=river.z+(s<0?-1:1)*(river.width+.64+R()*.84)
    const a=.47+R()*.8
    m.rock([path(z)+d,surface(d,z)+a*.02,z],a,a*(.52+R()*.49),a*1.07,WET_STONE,.86+R()*.32,10)
  }
  for(let k=0;k<10;k++){
    const z=130.5+k*.71+(R()-.5)*.17,d=(R()-.5)*.53
    const height=.34+R()*.18
    m.rock([path(z)+d,floor(z)-height*.82,z],.53+R()*.27,height,.43+R()*.18,STEP,.91+R()*.25,11)
  }
}
function fern(m,p,size,kind=FERN) {
  const r=m.R,start=r()*TAU,shade=.77+.45*r(),count=kind===FERN?7:5
  for(let i=0;i<count;i++){
    const a=start+i*2.4,k=size*(.58+.55*r())
    m.spray(p,a,k,k*(kind===FERN?.64:.96),k*(.07+.87*r()),kind,shade*(.78+.4*r()),k*(.2+r()*.19))
  }
}
function cedar(m,p,radius,height,near) {
  const R=m.R
  const twist=TAU*R(),lean=(R()-.5)*height*.15,extra=(R()-.5)*height*.1
  const levels=[-.1,.026,.09,.33,.64,.86,1]
  const axis=levels.map((k,i)=>shift(p,lean*k+sin(k*8+twist)*k,
    i===0?-1:k*height,extra*k+.4*k*cos(k*8)))
  const w=[1.76,1.37,1,.85,.59,.33,.08].map(t=>t*radius)
  const bright=.74+.46*R()
  m.tube(axis,w,BARK,near?16:7,bright)
  if(near)for(let i=0;i<7;i++){
    const a=twist+TAU*i/7,k=radius*(1.8+R()*1.85)
    let root=[ring(p,a,radius*.54,radius*1.86),
      ring(p,a+.09,radius*1.13,radius*.63),ring(p,a-.19,k*.7,.23),
      ring(p,a,k,-.11),ring(p,a+.13,k*1.38,-.45)]
    root=root.map((q,j)=>{
      if(j===0)return q
      const d=q[0]-path(q[2]),edge=abs(d)
      q[1]=mix(q[1],surface(d,q[2])+[0,.5,.12,.02,-.21][j],min(1,j*.4))
      if(edge<1.55)q[1]=min(q[1],floor(q[2])-.12+(j>=3?.08:0))
      return q
    })
    m.tube(root,[.44,.35,.25,.12,.029].map(k=>k*radius),LOG,near?8:6,bright)
  }
  // Offset, sagging branches with many overlapping leaf sprays.
  const b=near?8:4
  for(let i=0;i<b;i++){
    const a=twist+2.4*i,mid=i<2?3:4
    const primary=axis[mid],len=(.125+.15*R())*height
    const start=shift(primary,0,(R()-.5)*.245*height,0)
    const elbow=ring(start,a+.2,len*.39,len*(R()-.25)*.65)
    const tip=ring(elbow,a,len*.61,len*(R()-.46)*.56)
    const thick=radius*(.16+.26*R())
    if(near||i<2)m.tube([start,elbow,tip],[thick,thick*.6,.027],LOG,5,bright*.88)
    for(let j=0;j<(near?6:4);j++){
      const v=a+(j%2?1:-1)*(.6+R()*.9)
      const from=j<2?elbow:tip
      const k=.91+R()*2.18
      m.spray(from,v,k,k*1.12,(R()-.43)*k*1.24,j%3===0?NEEDLE:LEAF,(.76+.72*R())*(i<2?.9:1))
      if(near&&j<4){
        const q=ring(from,v,k*.65,-.15)
        m.spray(q,v-.88,k*.56,k*.63,.3*k,NEEDLE,1.18)
      }
    }
  }
  for(let j=0;j<7;j++){
    m.spray(axis[5],twist+2.4*j,2.6+R(),3.1,(R()-.44)*5,LEAF,.9+R()*.32)
  }
}
function forest(m,base) {
  const R=m.R
  const room=(d,z,r)=> {
    if(z>543||abs(d)<1.56+r*1.4)return false
    if(z>213&&z<235&&d>0&&d<10)return false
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
      const h=size*(.65+.58*R())
      m.rock(shift(point,0,-h*.24,0),size,h,size*(.65+.4*R()),ROCK,.76+.38*R(),D<6&&size>.3?8:5)
      if(i%8===0&&D<8)fern(m,shift(point,0,h*.6,0),.25+.38*R())
    }
    if(i<106 && room(d,z,-.36))fern(m,point,(.29+R()*.68)*(z>280&&z<384?1.3:1),R()>.68?BUSH:FERN)
    if(i<62&&z<540){
      const q=sign*(.75+.55*R())
      if(z>18&&(z<56||z>89))m.rock([path(z)+q,surface(q,z)-.02,z],.08+.1*R(),.055+.09*R(),.16,STEP,.83+R()*.25,5)
    }
  }
  for(let i=0;i<97;i++){
    const z=base+SPAN*R(),D=1.8+pow(R(),1.5)*34,d=(i%2?1:-1)*D
    const width=.18+pow(R(),2.4)*(D>15?.65:.86)
    if(!room(d,z,width))continue
    const pos=[path(z)+d,surface(d,z),z]
    cedar(m,pos,width,10+6*width+8*R(),D<9)
  }
  // Fallen wood near the moss garden.
  for(let j=0;j<4;j++){
    const z=base+SPAN*R(),d=(j%2?1:-1)*(3+R()*7),run=3.1+R()*5
    if(!room(d,z,.3)||z+run>544)continue
    const a=[path(z)+d,surface(d,z)+.5,z],b=[path(z+run)+d,surface(d,z+run)+.35,z+run]
    const c=shift(a,.28,.14,1.25)
    m.tube([a,c,b],[.32,.29,.18],LOG,8)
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
    const p=[path(z)+d,surface(d,z)+.046,z]
    const a=R()*TAU,l=.042+.105*R()
    const t=ring(p,a,l,.021),s=ring(p,a+1.46,l*.27,.008)
    m.rect(p,s,t,ring(p,a-1.54,l*.26,.008),17,.63+.54*R())
  }
  for(let j=0;j<80;j++){
    const z=base+R()*SPAN
    if(z>541||z>54&&z<89||z>215&&z<230)continue
    const d=(R()<.5?1:-1)*(1.21+R()**2*2.8)
    const p=[path(z)+d,surface(d,z)-.03,z]
    const k=.13+R()*.51
    for(let q=0;q<5;q++)m.spray(p,TAU*R(),k*.87,k*.57,k*(.38+R()*.8),q%2?FERN:BUSH,.94+.5*R(),k*.22)
  }
}
function footway(m,base) {
  const R=m.R
  for(let s=0;s<SPAN*4;s++){
    const z=base+s*.25,centre=path(z),height=floor(z)
    if(z>=-5&&z<17||z>=55&&z<=89){
      const suspension=z>=55
      const width=suspension?1.46:1.83
      m.box([centre,height-.058,z],width+R()*.055,.106,.238,WOOD,.73+.34*R())
      if(s%4===0){
        for(let sign of [-1,1]){
          const p=[centre+sign*(width/2-.055),height,z]
          const q=[path(z+1)+sign*(width/2-.055),floor(z+1),z+1]
          const r=suspension?.024:.072
          if(suspension||s%8===0)
            m.tube([shift(p,0,-.29,0),shift(p,0,1.07,0)],[r,r],suspension?CABLE:LOG,7)
          for(const h of [1,.49,-.11]){
            const a=shift(p,0,h,0),b=shift(q,0,h,0)
            const cable=suspension&&h>.05
            const thick=cable?.032:h<0?.12:.074
            m.tube([a,b],[thick,thick],cable?CABLE:WOOD,7)
          }
          if(z>=57&&z<87){
            const cableHeight=z=>1.24+((z-72)/15)**2*2.4
            const a=shift(p,0,cableHeight(z),0),b=shift(q,0,cableHeight(z+1),0)
            m.tube([a,b],[.055,.055],CABLE)
            m.tube([p,a],[.012,.012],CABLE,4)
          }
          if(z===57||z===87){
            m.box(shift(p,sign*.17,1.3,0),.31,5.1,.33,CABLE)
            m.box(shift(p,-sign*.39,3.55,0),1.25,.25,.33,CABLE)
            m.tube([shift(p,0,3.65,0),shift(p,sign*.8,-.19,z===57?-4:4)],[.05,.05],CABLE)
          }
        }
      }
    } else if(s%2===0&&z>17&&z<546){
      const rise=floor(z+.3)-floor(z-.3)
      if((z<130||z>137.2)&&(rise>.082||R()<.23)){
        const d=R()*.84-.42
        const k=.26+R()*.15
        if((z>143&&z<409||z>430)&&R()<.13){
          const s=R()<.5?1:-1
          m.tube([[centre+s*1.6,height+.18,z-.42],[centre+s*.75,height+.06,z-.19],
            [centre,height+.04,z+.09],[centre-s*.83,height-.04,z-.04],
            [centre-s*1.3,height-.15,z-.21]],[.22,.13,.071,.082,.03],LOG,8)
        }else{
          m.rock([centre+d,height-.193,z],.42+R()*.74,k,.26+R()*.27,STEP,.76+.51*R(),9)
          if(R()<.66)m.rock([centre-Math.sign(d)*.72,height-.15,z+.15],.34+R()*.32,k*.8,.38,STEP,.71+.37*R(),8)
        }
      }
    }
  }
}

function graniteShelf(m,h){
  const rows=23,count=96,shelf=[]
  for(let j=0;j<=rows;j++){
    const row=[],r=j/rows
    for(let i=0;i<count;i++){
      const a=i*TAU/count,lobe=(1+.059*cos(a*3.1+.18)+.035*cos(5*a-1.7))*r
      const x=5.8*sin(a)*lobe,z=3.89*cos(a)*lobe+.26
      const seam=smooth(.78,.97,sin(x*1.45+z*.64+.22*sin(z*1.7)))*.049
      const rough=.062*sin(x*1.113+z*2.1)*sin(z*1.53-.60*x)-seam
      const y=h+.16-.22*r*r-.63*smooth(.81,1,r)+rough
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
}
function sights(m,base) {
  const here=z=>z>=base&&z<base+SPAN
  if(here(8)){
    const z=8,d=3.1
    cedar(m,[path(z)+d,surface(d,z),z],1.17,19,true)
  }
  if(here(162)){
    const z=162,p=[path(z),floor(z),z],left=shift(p,-2,0,0),right=shift(p,2.2,0,0)
    cedar(m,left,1.05,21,true)
    m.tube([shift(left,0,-.56,0),shift(left,.2,2.3,0),shift(p,-.56,3.32,0),
      shift(p,.58,3.22,0),shift(right,-.58,2,0),shift(right,0,-.45,0)],
      [1.04,.64,.69,.52,.57,.95],LOG,11)
    for(let j=0;j<11;j++){
      const q=shift(p,m.R()*2.2-1,3.6,-.35+m.R()*.67)
      fern(m,q,.32+m.R()*.43)
    }
  }
  if(here(222)){
    const p=[path(224)+5.9,16,224]
    const b=(dx,dy,dz,w,h,l,mat,f)=>m.box(shift(p,dx,dy,dz),w,h,l,mat,f)
    b(0,1.25,0,4.8,2.7,5.2,WALL)
    b(0,.08,0,5.1,.3,5.5,STEP)
    b(0,.24,-3,2,.25,.8,WOOD)
    b(0,1.21,-2.64,1.06,2.15,.14,WOOD,.58)
    b(0,1.57,-2.72,.77,.86,.05,WINDOW)
    b(.37,1,-2.79,.076,.17,.09,CABLE)
    b(0,2.36,-2.77,1.36,.096,.41,WOOD)
    for(const s of [-1,1]){
      b(s*1.45,1.52,-2.68,1.16,1.12,.06,WINDOW)
      b(-2.46,1.5,s*1.15,.08,1.03,1.52,WINDOW)
      for(const k of [-1,0,1]) {
        b(s*1.45+k*.58,1.52,-2.73,.045,1.22,.06,WOOD)
        b(-2.52,1.5,s*1.15+k*.75,.04,1.12,.055,WOOD)
      }
      b(-2.51,1.52,s*1.15,.04,.04,1.5,WOOD)
      b(s*1.45,1.51,-2.76,1.33,.067,.05,WOOD)
      b(s*1.45,.91,-2.76,1.36,.083,.22,WOOD)
      b(s*2.36,1.36,-2.72,.15,2.8,.16,WOOD)
      for(let k=0;k<2;k++)m.box(shift(p,s*1.44,s>0?3.54-.16*k:2.46-.16*k,0),2.91,.17,6.32,ROOF,1,-1.07*s)
    }
    b(0,2.85,0,3.5,.65,5.15,WALL)
    b(0,3.28,0,1.45,.55,5.12,WALL)
  }
  if(here(243)){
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
      const d=q[0]-path(q[2]);if(abs(d)>1.1)fern(m,[q[0],surface(d,q[2]),q[2]],.54+R()*.64)
    }
  }
  if(here(285)){
    const R=m.R
    for(let i=0;i<24;i++){
      const z=286+R()*13,d=-2.58-R()**1.5*5.36,point=[path(z)+d,surface(d,z),z]
      const k=.31+R()*.88
      if(i%2===0){
        m.rock(shift(point,0,-.26*k,0),k,k*(.55+R()*.75),k*.92,ROCK,.86+R()*.32,10)
        mossMat(m,shift(point,0,-.02,0),k*.91,k*.7,1.13,i%4===0)
      }
      fern(m,point,.3+R()*.69)
    }
    const z=288,d=-5.45
    const p=[path(z)+d,surface(d,z)+.36,z]
    const q=[path(z+5)-3.8,surface(-3.8,z+5)+.51,z+5]
    m.tube([p,shift(p,.56,.22,1.33),q],[.61,.52,.38],LOG,9,1.03)
    for(let k=0;k<11;k++){
      const t=(k+.7)/11,at=p.map((v,i)=>mix(v,q[i],t))
      fern(m,shift(at,0,.46,0),.34+R()*.51)
    }
  }
  if(here(295)){
    const z=295,p=[path(z)+3.6,surface(3.6,z),z]
    cedar(m,p,1.43,23,true)
    m.tube([shift(p,0,5,.3),shift(p,-3,4.4,-.7),shift(p,-6.1,4.51,-.1),shift(p,-9.8,5.8,-1.1)],
      [.52,.31,.22,.09],LOG,8)
    for(let j=0;j<17;j++)fern(m,shift(p,-m.R()*6,4.67,m.R()-.95),.45)
  }
  if(here(356)){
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
  if(here(414)){
    for(const s of [-1,1]){
      const p=[path(414)+s*2.6,36,414]
      m.box(shift(p,0,.44,0),.49,.12,2.25,WOOD)
      for(const t of [-1,1])m.box(shift(p,0,.17,t*.88),.36,.55,.19,LOG)
    }
    const p=[path(420)-1.86,36,420]
    m.box(shift(p,0,.83,0),.14,1.72,.16,WOOD)
    m.box(shift(p,.24,1.46,0),1.18,.3,.12,WOOD)
    m.box(shift(p,-.14,1.12,0),1,.23,.12,WOOD)
    const face=(dx,y,w,h,s)=>m.rect(
      shift(p,dx-w,y+h,-.064),shift(p,dx+w,y+h,-.064),
      shift(p,dx+w,y-h,-.064),shift(p,dx-w,y-h,-.064),SIGN,s)
    face(.24,1.46,.54,.125,1);face(-.14,1.12,.43,.096,.6)
  }
  if(here(END)){
    const h=floor(END),R=m.R
    graniteShelf(m,h)
    for(let j=0;j<11;j++){
      const a=TAU*j/11,k=4.6+R()*.79
      m.rock([k*cos(a),h-1.63-R()*.67,END+k*sin(a)-.9],
        .89+.58*R(),.94,1.29,TALUS,.89+.18*R(),12)
    }
    for(let s of [-1,1])for(let i=0;i<60;i++){
      const z=END-11+14*R(),d=s*(2.7+R()*2.5)
      fern(m,[path(z)+d,surface(d,z),z],.59+R()*.51,BUSH)
    }
    for(let k=0;k<88;k++){
      const z=END+1+R()**1.41*20.4,d=-4.4-R()**1.2*13.2
      const p=[path(z)+d,surface(d,z)-.08,z]
      fern(m,p,.61+R()*.77,BUSH)
      if(k%8===0&&z>END+4&&d<-8){
        const q=shift(p,-.39,2.68,.16),tip=shift(q,.34,2.68+R()*.7,-.19)
        m.tube([p,q,tip],[.28,.17,.065],WOOD,8,.87+R()*.18)
        for(let j=0;j<3;j++){
          const a=R()*TAU,start=shift(q,0,.48+j*.59,0)
          m.tube([start,ring(start,a,.61+j*.17,.19),ring(start,a+.11,1.06+j*.2,.49)],
            [.09,.055,.019],WOOD,6,.94)
        }
      }
    }
  }
}
export function chunk(i) {
  const m=new Mesh(121031+i*11593),base=SPAN*i
  terrain(m,base)
  if(base<END){
    footway(m,base)
    forest(m,base)
    litter(m,base)
    waterways(m,base)
  }
  sights(m,base)
  return m.pack()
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
        const y=mix(low,shape,smooth(0,.55,t)*(1-smooth(.78,1,t)))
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
  const tip=ring(p,a,length,rise)
  const mid=ring(p,a,length*.56,rise*.56+.066*length)
  const b=ring(mid,a+PI/2,width,width*roll)
  const c=ring(mid,a-PI/2,width*.86,-width*roll)
  m.rect(p,b,tip,mid,kind,l)
  m.rect(p,mid,tip,c,kind,l*.84)
}
function fernShape(m,p,size,density,shade){
  const R=m.R,base=TAU*R(),count=density?7:5
  for(let j=0;j<count;j++){
    const a=base+2.38*j+R()*.3,l=size*(.5+R()*.6)
    const r=.45+R()*.47
    const f=u=>ring(p,a,u*l,l*(sin(u*PI*.91)*r+u*.14))
    const stems=[f(0),f(.28),f(.66),f(1)]
    m.tube(stems,[.012,.009,.006,.002].map(k=>k*size),FROND,3,shade*1.13)
    const slots=density?11:7
    for(let k=1;k<=slots;k++){
      const t=k/(slots+1)
      const at=f(t),span=l*max(.02,(.15+.08*sin(t*PI))*(1-t*.66))
      for(let s of [-1,1]){
        const dir=a+s*(.88+(1-t)*.43)
        const w=span*(.67+.45*R()),h=w*(.52-.56*t)
        leafBlade(m,at,dir,w,w*(.11+R()*.1),h,FROND,
          shade*(.85+.32*R()),.45*Math.sin(t*TAU+s))
        if(density&&k<8&&R()<.68){
          const q=ring(at,dir,w*.39,h*.82)
          leafBlade(m,q,dir-s*.8,w*.37,w*.075,w*.06,FROND,shade*.82)
        }
      }
    }
    leafBlade(m,f(.84),a,l*.19,l*.04,.035,FROND,shade*1.15)
  }
}
function mossMat(m,p,rx,rz,strength,rich){
  const R=m.R,n=rich?16:8
  for(let j=0;j<n;j++){
    const a=TAU*R(),r=R()**.74
    const q=shift(p,rx*cos(a)*r,0,rz*sin(a)*r)
    const d=q[0]-path(q[2])
    const s=(.045+R()**1.46*.16)*strength
    q[1]=surface(d,q[2])+s*.04
    m.rock(q,s,s*(.31+R()*.54),s*(.7+R()*.52),MOSS,.74+.54*R(),5)
    if(rich&&j%3===0){
      const plant=shift(q,0,s*.51,0)
      leafBlade(m,plant,a+.7,s*1.15,s*.17,s*.62,MOSS,1.14)
    }
  }
}
function litterPile(m,p,radius,count){
  const R=m.R
  for(let j=0;j<count;j++){
    const a=R()*TAU,r=R()**.64*radius
    const q=ring(p,a,r,.023),d=q[0]-path(q[2])
    q[1]=surface(d,q[2])+.023+R()*.016
    const l=.04+.129*R()**1.6,w=l*(.14+.2*R())
    leafBlade(m,q,a+3*R(),l,w,.014+R()*.026,DRY_LEAF,.58+.75*R(),R()-.5)
  }
}
function wetWood(m,z,low){
  const R=m.R,suspension=z>52,width=suspension?1.46:1.83,height=floor(z)
  const center=path(z)
  const material=suspension?FIXING:PEBBLE
  for(const s of [-1,1]){
    const d=s*(width*.33+R()*.033)
    m.rock([center+d,height-.004,z],.025+.008*R(),.012,.021,FIXING,1.1,6)
    if(z%(suspension?1:2)===0){
      const p=[center+s*(width*.5-.037),height,z]
      if(!suspension){
        for(let j=0;j<(low?3:5);j++){
          const u=.34+j*.115+R()*.09,q=shift(p,-s*.048,u,(R()-.5)*.047)
          m.rock(q,.019+R()*.027,.032+R()*.039,.028,MOSS,.82+.3*R(),6)
        }
        m.box(shift(p,-s*.015,1.016,0),.151,.046,.147,22,.72,R()*.06)
      }else{
        for(const h of [.49,1.002]){
          m.box(shift(p,0,h,0),.087,.099,.098,material,1.08)
          m.rock(shift(p,-s*.048,h,0),.017,.026,.024,FIXING,.78,5)
        }
      }
    }
  }
  if(R()<.42 && !suspension){
    const p=[center+(R()-.5)*1.4,height+.008,z+.09]
    leafBlade(m,p,R()*TAU,.11+R()*.1,.028,.021,DRY_LEAF,.83+.3*R())
  }
}
export function closeDetail(tile,low=false){
  const m=new Mesh(928316+tile*10861,low?4500:12000),R=m.R
  const base=tile*DETAIL_SPAN,rich=!low
  const byTrail=(d,z,y=0)=>[path(z)+d,surface(d,z)+y,z]
  // Different from scatter: several surface scales in habitat patches, with
  // open pockets between them and towards the walking line.
  for(let i=0;i<(rich?85:49);i++){
    const z=base+(i+R())*DETAIL_SPAN/(rich?85:49)
    const garden=band(241,275,382,403,z)
    const bridge=band(49,55,89,97,z)
    const shore=1-smooth(112,133,z),edge=smooth(531,548,z)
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
    const r=shore>.08?stream(z):null
    const nearRiver=r&&abs(d-r.x)<r.width+.4
    const touchRock= i%5===1 || nearRiver
    if(touchRock&&(!nearRiver||bridge<.78)){
      const a=.038+R()**2*.27
      const p=byTrail(d,z,a*.08)
      if(nearRiver)p[1]=r.h-a*.23
      m.rock(p,a,a*(.42+R()*.66),a*(.64+R()*.72),PEBBLE,.78+R()*.39,rich?7:6)
    }
    if(nearRiver)continue
    if(habitat+.275*garden>.57&&abs(d)>1.39&&i%2===0){
      const p=byTrail(d,z)
      mossMat(m,p,.34+R()*.57,.19+R()*.49,.79+R()*.59,rich)
    }
    if(z>17&&bridge<.4&&i%3===0){
      const d0=s*(limit(z)+.13+R()*.63)
      litterPile(m,byTrail(d0,z),.24+R()*.28,rich?11:6)
    }
    if(abs(d)>1.54&&i%(rich?7:11)===2&&habitat+.36*garden>.47){
      const p=byTrail(d,z,-.04)
      const size=(.39+R()**1.3*.72)*(1+.21*garden)
      fernShape(m,p,size,rich&&abs(d)<3.8,.76+.42*R())
      if(rich&&R()<.52)
        fernShape(m,byTrail(d+s*.38,z+.34),size*.66,false,1.09)
    }
    if(z>92&&z<527&&i%12===3&&abs(d)>1.42&&abs(d)<4.5){
      // Broken twigs that lie across moss seams and follow the trail grade.
      const a=TAU*R(),p=byTrail(d,z,.078),k=.46+.97*R()
      let q=ring(p,a,k,.05),r=ring(p,a+.32,k*.43,.066)
      const conform=x=>{
        const w=x[0]-path(x[2])
        x[1]=surface(w,x[2])+.04
        if(abs(w)<limit(x[2]))x[1]=min(x[1],floor(x[2])+.02)
        return x
      }
      m.tube([p,conform(r),conform(q)],[.065,.042,.01],PEBBLE,5,.75)
    }
  }
  for(let i=0;i<DETAIL_SPAN*(rich?4:2);i++){
    const z=base+i*(rich?.25:.5)
    if(z>=-5&&z<17||z>=55&&z<=89)wetWood(m,z,low)
  }
  return m.pack()
}
