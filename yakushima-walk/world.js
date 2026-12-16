// A seeded strip of forest at a time. Each mesh stores P.xyz, N.xyz,
// material, baked light, u, v; the GPU shades them in a single draw.
import {END, path, floor, clamp, mix, band, smooth} from './trail.js'
export const SPAN = 24, STRIDE = 10
const {sin, cos, abs, pow, max, min, hypot, PI} = Math
const TAU = 2*PI
const SOIL=0, ROCK=1, BARK=2, WOOD=3, WATER=4, FERN=5, LEAF=6, CABLE=7,
  STEP=8, RIDGE=9, GRANITE=10, ROOF=11, WALL=12, BUSH=13, LOG=14, WINDOW=15, SIGN=16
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
  // Last rise is bare granite falling away into a deep valley.
  const edge=smooth(535,548,z)
  const brink=3.1-(d*d*.14)+.31*cos(d*1.5)
  const drop=max(0,z-END-brink)
  y=mix(y,h-.08-.12*D*.17+.09*hill-min(75,drop*2.9+max(0,D-3)*1.4),edge)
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
      const i=m.point([path(z)+r.x+d,r.h+foam,z],up,WATER,1,d/width,z)
      if(row&&col)m.cell(i-22,i-21,i,i-1)
    }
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
  m.tube(axis,w,BARK,near?12:6,bright)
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
    m.tube(root,[.5,.4,.28,.15,.04].map(k=>k*radius),LOG,6,bright)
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
      m.spray(from,v,k,k*1.12,(R()-.43)*k*1.24,LEAF,(.76+.72*R())*(i<2?.9:1))
      if(near&&j<4){
        const q=ring(from,v,k*.65,-.15)
        m.spray(q,v-.88,k*.56,k*.63,.3*k,LEAF,1.18)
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
      if(rise>.082||R()<.23){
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
  if(here(295)){
    const z=295,p=[path(z)+3.6,surface(3.6,z),z]
    cedar(m,p,1.43,23,true)
    m.tube([shift(p,0,5,.3),shift(p,-3,4.4,-.7),shift(p,-6.1,4.51,-.1),shift(p,-9.8,5.8,-1.1)],
      [.52,.31,.22,.09],LOG,8)
    for(let j=0;j<17;j++)fern(m,shift(p,-m.R()*6,4.67,m.R()-.95),.45)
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
    m.rock([0,h-2.6,END-.95],4.6,2.7,4.6,GRANITE,1,22)
    for(let j=0;j<21;j++){
      const a=TAU*j/21,k=2.6+R()
      m.rock([k*cos(a),h-.68-R()*.4,END+k*sin(a)-.7],.91+.69*R(),.89,1.35,GRANITE,.86+.2*R(),11)
    }
    for(let s of [-1,1])for(let i=0;i<60;i++){
      const z=END-11+14*R(),d=s*(2.7+R()*2.5)
      fern(m,[path(z)+d,surface(d,z),z],.59+R()*.51,BUSH)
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
