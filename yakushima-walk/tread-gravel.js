// Weathered granite grains sit through the packed humus, in small
// erosion pockets rather than all-over gravel. Their skirts are inside
// the real rendered ground, and tops never change the walkable profile.
const {sin,cos,abs,sqrt,PI,hypot}=Math
const TAU=PI*2
export function gravelSites(base,span,{random,path,limit,groundY,wetBank},low=false){
 if(base<150||base>=420)return []
 const R=random(1639271+base*8753),out=[],cap=low?23:42
 const valid=(d,z)=>z>=150&&z<420&&!(z>=155&&z<=166)&&!(z>=211&&z<=232)&&
  !(z>=262&&z<=275)&&abs(d)<limit(z)*.93&&!wetBank(d,z,.18)
 for(let z=base+.68+R()*.9;z<base+span-.76;z+=1.17+R()*2.38){
   const side=R()<.5?-1:1,d=side*(.21+R()*.57)
   if(!valid(d,z)||R()<.16)continue
   const rx=.17+R()*.16,pocketLength=.25+R()*.25,slant=(R()-.5)*.42
   for(let j=0;j<(low?8:13)&&out.length<cap;j++){
     const a=R()*TAU,r=sqrt(R()),zz=z+pocketLength*r*sin(a),dd=d+rx*r*cos(a)+(zz-z)*slant
     if(!valid(dd,zz))continue
     const x=path(zz)+dd,radius=.017+R()**1.83*.066
     if(abs(groundY(x+.09,zz)-groundY(x-.09,zz))>.102)continue
     const rz=radius*(.62+R()*.60),angle=R()*TAU,exposed=.006+radius*.32
     // Require the entire footprint to stay within undisturbed tread.
     if(!valid(dd+radius*1.1,zz)||!valid(dd-radius*1.1,zz)||!valid(dd,zz+rz*1.1)||!valid(dd,zz-rz*1.1))continue
     if(out.some(p=>hypot(p.x-x,p.z-zz)<.50*(p.rx+radius)))continue
     out.push({x,z:zz,rx:radius,rz,angle,exposed,shade:.54+R()*.32,phase:R()*TAU})
   }
 }
 return out
}
export function packTreadGravel(m,base,span,env,low){
 const sites=gravelSites(base,span,env,low),{groundY}=env
 for(const {x,z,rx,rz,angle,exposed,shade,phase} of sites){
   const first=m.n,N=7,ca=cos(angle),sa=sin(angle),rings=[[-.022,.91],[.004,1.],[exposed*.89,.53]]
   for(let k=0;k<3;k++)for(let j=0;j<N;j++){
     const t=TAU*j/N,irreg=.91+.12*sin(3*t+phase)+.067*cos(2*t-phase)
     const vx=cos(t)*rx*rings[k][1]*irreg,vz=sin(t)*rz*rings[k][1]*irreg
     const px=x+ca*vx-sa*vz,pz=z+sa*vx+ca*vz
     const py=groundY(px,pz)+rings[k][0]+(k===2?.0025*sin(t*3+phase):0)
     const ny=k===0?.09:k===1?.48:.86
     const [nx,nz]=[ca*cos(t)-sa*sin(t),sa*cos(t)+ca*sin(t)]
     const h=hypot(nx*(1-ny),ny,nz*(1-ny))
     m.point([px,py,pz],[nx*(1-ny)/h,ny/h,nz*(1-ny)/h],52,shade*(.88+.09*k),j/N,k/3)
   }
   for(let k=0;k<2;k++)for(let j=0;j<N;j++){
     const a=first+k*N+j,b=first+k*N+(j+1)%N,c=b+N,d=a+N
     m.cell(a,d,c,b)
   }
   const px=x+rx*.11*sin(phase),pz=z+rz*.11*cos(phase)
   const center=m.point([px,groundY(px,pz)+exposed,pz],[0,1,0],52,shade,0.5,1.)
   for(let j=0;j<N;j++)m.tri(first+N*2+j,center,first+N*2+(j+1)%N)
 }
 return sites.length
}
