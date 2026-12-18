import {band,smooth} from './trail.js?v=7'

// Runnels are short and broken by embedded stones. They track downhill,
// not along a random world-space stripe or across an even row of steps.
const {sin,abs,max}=Math
export function scrambleWash(d,z){
  const climate=band(449,455,533,540,z)
  const a=.443+.134*sin(.127*z+.12)+.057*sin(.436*z)
  const b=-.462+.102*sin(.166*z+.96)+.051*sin(.357*z+2.1)
  const erosionA=smooth(.12,.73,.52+.36*sin(.219*z)+.17*sin(.557*z+2.0))
  const erosionB=smooth(.24,.86,.53+.39*sin(.277*z+1.16)+.15*sin(.663*z))
  const widthA=.081+.044*erosionA,widthB=.070+.038*erosionB
  const laidA=(1-smooth(.017,widthA,abs(d-a)))*erosionA
  const laidB=(1-smooth(.015,widthB,abs(d-b)))*erosionB
  return max(laidA,laidB)*climate
}
export const scrambleWashGLSL=`
float scrambleRain(float z){
  return smoothstep(449.,455.,z)*(1.-smoothstep(533.,540.,z));
}
float washGroove(float d,float z){
  float a=.443+.134*sin(.127*z+.12)+.057*sin(.436*z);
  float b=-.462+.102*sin(.166*z+.96)+.051*sin(.357*z+2.1);
  float erosionA=smoothstep(.12,.73,.52+.36*sin(.219*z)+.17*sin(.557*z+2.0));
  float erosionB=smoothstep(.24,.86,.53+.39*sin(.277*z+1.16)+.15*sin(.663*z));
  float widthA=.081+.044*erosionA,widthB=.070+.038*erosionB;
  float laidA=(1.-smoothstep(.017,widthA,abs(d-a)))*erosionA;
  float laidB=(1.-smoothstep(.015,widthB,abs(d-b)))*erosionB;
  return max(laidA,laidB)*scrambleRain(z);
}
vec2 tiltedGraniteJoints(vec3 p,vec3 N,float grit){
  vec2 face=vec2(p.x*.629+p.z*.79,p.y*1.35-p.z*.73+.197*p.x);
  float fault=n(face*vec2(.413,.28)+vec2(12.50,.39));
  float split=n(face*vec2(.753,1.14)+vec2(.478,.046));
  float weather=smoothstep(.24,.76,.75*fault+.25*grit);
  float u=face.y+.46*split+.19*n(face*vec2(.747,.303))+.14*weather;
  float v=face.x*.58+face.y*.39+.27*fault+.21*n(face*vec2(.530,.369));
  float joint=(1.-smoothstep(.017,.084,abs(fract(u*.82+.04)-.37)))*(.31+.69*weather);
  float crossJoint=(1.-smoothstep(.022,.108,abs(fract(v+.21)-.67)))*(.32+.68*split);
  float quartz=1.-smoothstep(.033,.089,abs(fract(u*.82+.04)-.415));
  quartz*=smoothstep(.57,.83,.59*split+.41*fault)*smoothstep(.20,.85,N.y+.14*fault);
  return vec2(max(joint,.51*crossJoint),quartz);
}
`
