// Long wet leaf-litter channels, not evenly graveled rectangles. Qualities
// vary along the compressed walking scene but the route height is fixed.
import {band,smooth,path} from './trail.js?v=7'
const qs=Object.freeze([
 [143,152,185,209,.52],[236.8,252,309,344,.83],[341,356,394,409,.56]
].map(Object.freeze))
export function treadAmount(z){
 return Math.max(...qs.map(([a,b,c,d,f])=>f*band(a,b,c,d,z)))
}
const profile=(z,d)=>.112*Math.sin(z*.81)+.076*Math.sin(2.72*z+d*.84)
export function treadOffset(d,z){
 return profile(z,d)*treadAmount(z)
}
const f=n=>Number(n).toFixed(4)
export const forestTreadGLSL=`
float treadAmount(float z){
  return max(${f(qs[0][4])}*smoothstep(${f(qs[0][0])},${f(qs[0][1])},z)*(1.-smoothstep(${f(qs[0][2])},${f(qs[0][3])},z)),
    max(${f(qs[1][4])}*smoothstep(${f(qs[1][0])},${f(qs[1][1])},z)*(1.-smoothstep(${f(qs[1][2])},${f(qs[1][3])},z)),
    ${f(qs[2][4])}*smoothstep(${f(qs[2][0])},${f(qs[2][1])},z)*(1.-smoothstep(${f(qs[2][2])},${f(qs[2][3])},z))));
}
float treadOffset(float d,float z){
  return treadAmount(z)*(.112*sin(z*.81)+.076*sin(2.72*z+d*.84));
}
`
export function treadRoots(m,base,span,env,isWet){
 if(treadAmount(base+.01)+treadAmount(base+.5*span)+treadAmount(base+.99*span)<.01)return 0
 const {groundY,random}=env,R=random(632211+base*8803)
 const cache=m.R
 let roots=0
 m.R=R
 const at=(d,z,lift)=>[path(z)+d,groundY(path(z)+d,z)+lift,z]
 try{
 for(let z=base+.82+R();z<base+span-.6;z+=1.38+2.47*R()){
   const zone=treadAmount(z)
   if(zone<.21||(z>156.8&&z<165.5)||(z>262.9&&z<274.2)||R()<.26)continue
   const s=R()>.48?1:-1,k=.37+.42*R(),off=.63+.65*R()
   if(isWet(s*off,z,.45)||isWet(s*2.14,z-.22,.46))continue
   const hook=.23+.33*R(),anchor=at(s*(1.71+R()*.42),z-.36,-.16)
   const joint=at(s*off,z+.10,-.047)
   const tip=z+.50*R()+.26
   const reach=zone>.66?.03+.38*R():.47+.32*R()
   m.tube([anchor,at(s*off*1.17,z-.16,-.052),joint,
     at(s*reach,z+.31,-.060),at(s*(reach*.61-.17),tip,-.052)],
      [.15+.081*k,.12*k,.086*k,.034*k,.013],31,8,.72+.24*R())
   if(R()>.33){
     m.tube([joint,at(s*(off*.6+.25),z+hook,-.039),at(s*(off*.5+.22),z+hook+.36,-.052)],
      [.062*k,.035*k,.009],31,6,.68+.23*R())
   }
   for(let j=0;j<2;j++){
     const d=s*(.49+.38*R()),zz=z+(.14+j*.25)*R()-.21
     const a=.039+R()**1.65*.093
     if(!isWet(d,zz,.21))
       m.rock(at(d,zz,-a*.33),a,a*(.38+.48*R()),a*(.64+.56*R()),52,.62+.34*R(),6,0)
   }
   roots++
 }
 }finally{m.R=cache}
 return roots
}
