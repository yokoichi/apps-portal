// Local moisture suspended within the rocks. A short closed ellipsoid
// integral terminates at the visible surface depth, not at the viewport.
// xyz of actual surface layer + radii along/across stream + density.
export const mistPockets=Object.freeze([
 [-3.86,1.40,37.87,1.26,.36,1.38,.137,0],
 [-3.10,1.29,35.60,1.36,.29,1.74,.104,0],
 // The small plume at the real landing fades before obscuring the
 // neighboring black moss or turning the entire channel milky.
 [-3.22,1.63,38.14,.53,.44,.85,.119,0],
 [-5.77,3.80,41.02,.65,.34,.84,.124,0],
 [-2.32,-1.25,64.61,1.92,.39,6.08,.027,1],
 [1.13,-2.91,76.40,3.31,.51,7.31,.025,1],
 [4.07,6.89,135.85,3.89,.28,1.28,.047,2],
 [10.12,6.56,137.75,4.15,.38,1.26,.031,2]
].map(Object.freeze))
export function integratePocket(eye,ray,clip,center,radii){
 const o=eye.map((v,i)=>(v-center[i])/radii[i])
 const d=ray.map((v,i)=>v/radii[i])
 const a=d.reduce((s,v)=>s+v*v,0),b=d.reduce((s,v,i)=>s+v*o[i],0)
 const c=o.reduce((s,v)=>s+v*v,0),r=b*b-a*(c-1)
 if(r<=0||a<=1e-10)return 0
 const h=Math.min(clip,(-b+Math.sqrt(r))/a),l=Math.max(0,(-b-Math.sqrt(r))/a)
 if(h<=l)return 0
 const F=t=>t*(1-c-b*t-a*t*t/3)
 return Math.max(0,F(h)-F(l))
}
const literal=n=>Number(n).toFixed(4)
const lines=mistPockets.map(([x,y,z,rx,ry,rz,w,group])=>
 `  if(zone==${group}) mist+=${literal(w)}*pocket(clearance,ray,
      vec3(${[x,y,z].map(literal).join(',')}),vec3(${[rx,ry,rz].map(literal).join(',')}),${literal(z*.27)});`).join('\n')
export const riverMistGLSL=`
float pocket(float depth,vec3 ray,vec3 center,vec3 size,float phase){
  vec3 drift=vec3(.21*sin(time*.39+phase),.029*sin(time*.52+phase),.18*cos(time*.28+phase));
  vec3 off=(eye-center-drift)/size,along=ray/size;
  float qa=dot(along,along),qb=dot(along,off),qc=dot(off,off);
  float disc=qb*qb-qa*(qc-1.);
  if(disc<=0.)return .0;
  float root=sqrt(disc);
  float a=max(0.,(-qb-root)/qa),b=min(depth,(-qb+root)/qa);
  if(a>=b)return .0;
  // Integral of 1-(ray point in the scaled ellipsoid)^2.
  float area=(b-a)*(1.-qc-qb*(a+b)-qa*(a*a+a*b+b*b)/3.);
  vec3 p=eye+ray*(a+b)*.5;
  float banding=.5+.5*sin(3.72*p.x+2.26*p.z+.84*p.y+sin(p.y*4.9-.36*time));
  return max(0.,area)*(.68+.32*banding);
}
float riverMoisture(vec3 ray,float clearance){
  if(eye.z<20.||eye.z>151.||eye.z>104.&&eye.z<116.)return .0;
  int zone=eye.z<52.?0:eye.z<115.?1:2;
  float mist=.0;
${lines}
  return 1.-exp(-min(.38,mist));
}
`
