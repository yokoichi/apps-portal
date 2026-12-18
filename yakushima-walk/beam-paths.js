import {path,floor,smooth} from './trail.js?v=7'

const sun=[.433,.797,.421]
export const BEAM_AXIS=Object.freeze(sun.map(k=>k/Math.hypot(...sun)))
// z, trail-side offset, width, length, level above the approximate soil.
export const beamAnchors=Object.freeze([
  [37.4,-2.4,1.1,10.8,.26],
  [75.5,3.06,1.25,13.2,.13],
  [137.9,-1.72,.93,10.4,.24],
  [237.5,1.46,.78,11.2,.18],
  [274.72,2.51,.76,13.9,.41],
  [276.1,-2.29,.93,15.9,.24],
  [281.5,1.30,1.27,16.6,.30],
  [285.41,-.29,.63,15.1,.20],
  [289.82,-3.17,1.25,16.1,.16],
  [292.41,1.82,.76,14.25,.35],
  [308.5,2.64,1.02,14.4,.32],
  [356.9,-1.6,1.28,13.1,.20],
  [512.4,2.15,.93,10.2,.26]
].map(([z,d,r,len,h])=>Object.freeze([path(z)+d,floor(z)+h,z,r,len])))
function amount(p,a){
 const q=p.map((v,i)=>v-a[i])
 const len=a[4],r=a[3]
 const t=q[0]*BEAM_AXIS[0]+q[1]*BEAM_AXIS[1]+q[2]*BEAM_AXIS[2]
 if(t<0||t>len)return 0
 const radial=Math.hypot(...q.map((v,i)=>v-t*BEAM_AXIS[i]))/(r*(.78+.39*t/len))
 return (1-smooth(.17,.98,radial))*smooth(.10,2.9,t)*(1-smooth(len*.75,len,t))
}
export const beamAt=p=>Math.max(...beamAnchors.map(a=>amount(p,a)))
export function isHighCanopyGap(a,b){
 if(a[2]<266||a[2]>312||a[1]<floor(a[2])+6.9)return false
 const samples=[a,a.map((v,i)=>(v+b[i])*.5),b]
 let count=0
 for(const p of samples){
   if(beamAt(p)>.39)count++
 }
 return count>1
}
const f=x=>Number(x.toFixed(5)).toFixed(5)
export const beamPathGLSL=`
float canopyColumn(vec3 p,vec3 centre,float radius,float len){
  vec3 axis=normalize(vec3(.433,.797,.421));
  vec3 q=p-centre;
  float t=dot(q,axis);
  if(t<0.||t>len)return 0.;
  float rad=length(q-t*axis)/(radius*(.78+.39*t/len));
  return (1.-smoothstep(.17,.98,rad))*smoothstep(.10,2.9,t)*(1.-smoothstep(len*.75,len,t));
}
float beamAt(vec3 p){
  float s=0.;
  ${beamAnchors.map(([x,y,z,r,l])=>`if(abs(p.z-${f(z)})<${f(l*.52+r)})s=max(s,canopyColumn(p,vec3(${f(x)},${f(y)},${f(z)}),${f(r)},${f(l)}));`).join('\n  ')}
  return s;
}
`

// Finite-cylinder proposal interval; the original varying, feathered
// radius below is still the final density of each light shaft.
export function beamSpan(eye,ray,a,depth){
  const dot=(u,v)=>u.reduce((k,x,i)=>k+x*v[i],0)
  const q=eye.map((x,i)=>x-a[i]),h=dot(q,BEAM_AXIS),z=dot(ray,BEAM_AXIS)
  const p=q.map((x,i)=>x-h*BEAM_AXIS[i]),v=ray.map((x,i)=>x-z*BEAM_AXIS[i])
  let lo=0,hi=depth
  if(Math.abs(z)<1e-5){if(h<0||h>a[4])return null}
  else{
    const x=-h/z,y=(a[4]-h)/z
    lo=Math.max(lo,Math.min(x,y));hi=Math.min(hi,Math.max(x,y))
  }
  const A=dot(v,v),B=dot(p,v),C=dot(p,p)-(a[3]*1.168)**2
  if(A<1e-7){if(C>0)return null}
  else{
    const D=B*B-A*C
    if(D<0)return null
    const r=Math.sqrt(D)
    lo=Math.max(lo,(-B-r)/A);hi=Math.min(hi,(-B+r)/A)
  }
  return hi>lo?[lo,hi]:null
}
export const beamIntegrationGLSL=`
vec2 finiteCanopySpan(vec3 O,vec3 R,vec3 origin,float r,float lengthOfBeam,float maxDepth){
  vec3 axis=normalize(sun),q=O-origin;
  float h=dot(q,axis),v=dot(R,axis);
  vec2 span=vec2(0.,maxDepth);
  if(abs(v)<.00001){
    if(h<0.||h>lengthOfBeam)return vec2(0.);
  }else{
    vec2 axial=vec2(-h,lengthOfBeam-h)/v;
    span.x=max(span.x,min(axial.x,axial.y));
    span.y=min(span.y,max(axial.x,axial.y));
  }
  vec3 side=q-axis*h,p=R-axis*v;
  float A=dot(p,p),B=dot(side,p),C=dot(side,side)-r*r*1.364224;
  if(A<.0000001){
    if(C>0.)return vec2(0.);
  }else{
    float D=B*B-A*C;
    if(D<0.)return vec2(0.);
    vec2 rim=(-B+vec2(-1.,1.)*sqrt(D))/A;
    span.x=max(span.x,rim.x);span.y=min(span.y,rim.y);
  }
  return span;
}
float sampleCanopyLight(vec3 p){
  vec3 at=lightSpace(p)*.5+.5;
  float cover=1.-smoothstep(.410,.496,max(abs(at.x-.5),abs(at.y-.5)));
  float light=texture(shade,at-vec3(0.,0.,.00043));
  return cover*light;
}
float integrateColumn(vec3 ray,float dist,vec3 origin,float r,float len,float low){
  if(abs(eye.z-origin.z)>25.7||dist<.08)return 0.;
  vec2 reach=finiteCanopySpan(eye,ray,origin,r,len,dist);
  if(reach.y-reach.x<.028)return 0.;
  float d=reach.y-reach.x;
  float light=0.;
  int count=low>.5?2:5;
  for(int i=0;i<5;i++){
    if(i>=count)break;
    float s=reach.x+(float(i)+.5)*d/float(count);
    vec3 point=eye+s*ray;
    float density=canopyColumn(point,origin,r,len);
    float clear=sampleCanopyLight(point);
    float variation=.70+.30*sin(dot(point,vec3(.40,.79,.46))+sin(time*.25)*.22);
    // Thin scatter remains around the edges of a narrow illuminated
    // lobe even if one foliage sample fully covers its center.
    float lightPatch=clamp(clear+.17*sampleCanopyLight(point+vec3(.24,.19,-.21)),0.,1.);
    light+=density*(.079+.921*lightPatch)*variation;
  }
  return light*d/float(count);
}
float integratedShafts(vec3 ray,float dist,float low){
  float amount=0.;
  ${beamAnchors.map(([x,y,z,r,l])=>`amount+=integrateColumn(ray,dist,vec3(${f(x)},${f(y)},${f(z)}),${f(r)},${f(l)},low);`).join('\n  ')}
  return amount;
}
`;
