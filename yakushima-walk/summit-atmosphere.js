import {cloudLobeGLSL} from './cloud-lobes.js?v=20261224.1'
import {cloudBillowGLSL} from './cloud-billow.js?v=20261224.1'
// Thin gorge humidity follows the landscape. Integrated world-space
// intervals use the actual terrain depth: a cloud never paints over a
// nearer ridge and is continuous through the skyline edge.
// Centre track sampled from the rendered DEM. These are artistic weather
// pockets, not surveyed weather data. All distances are local world units.
export const gorgePockets=[
  {centre:[-127,17,723],radius:[27,7.3,132],angle:1.14,density:.0092,seed:.31},
  {centre:[-48,20.5,880],radius:[59,6.4,109],angle:.64,density:.0058,seed:.72},
  {centre:[-61,33,961],radius:[69,7.6,115],angle:.89,density:.0059,seed:.44},
  {centre:[116,37.5,956],radius:[63,8.4,112],angle:.53,density:.0062,seed:.89},
]
const scalar=a=>Number.isInteger(a)?a+'.0':String(a)
const glVec=a=>'vec'+a.length+'('+a.map(scalar).join(',')+')'
const rotate=(p,c,s)=>[p[0]*c-p[2]*s,p[1],p[0]*s+p[2]*c]
export function gorgeRayLength(eye,ray,distance,{centre,radius,angle}){
 const c=Math.cos(angle),s=Math.sin(angle)
 const q=rotate(eye.map((x,i)=>x-centre[i]),c,s).map((x,i)=>x/radius[i])
 const v=rotate(ray,c,s).map((x,i)=>x/radius[i])
 const dot=(a,b)=>a.reduce((sum,x,i)=>sum+x*b[i],0)
 const a=dot(v,v),b=dot(q,v),det=b*b-a*(dot(q,q)-1)
 if(det<=0)return 0
 const d=Math.sqrt(det)
 return Math.max(0,Math.min(distance,(-b+d)/a)-Math.max(0,(-b-d)/a))
}
const pocket=p=>[
 glVec(p.centre),glVec(p.radius),
 glVec([Math.cos(p.angle),Math.sin(p.angle)].map(v=>Number(v.toFixed(6)))),
 scalar(p.density),scalar(p.seed),
].join(',')
const pocketsGLSL=gorgePockets.map(p=>'gorgePocket(ray, dist, '+pocket(p)+', air, trans);').join('\n  ')
export const summitAtmosphere=`
${cloudBillowGLSL}
${cloudLobeGLSL}
vec2 vapourInterval(vec3 ray,float distance,vec3 centre,vec3 extent){
  vec3 q=(eye-centre)/extent,v=ray/extent;
  float a=dot(v,v),b=dot(v,q),c=dot(q,q)-1.;
  float det=b*b-a*c;
  if(det<=0.)return vec2(0.);
  float d=sqrt(det);
  return vec2(max(0.,(-b-d)/a),min(distance,(-b+d)/a));
}
vec3 alongValley(vec3 p,vec2 basis){
  return vec3(p.x*basis.x-p.z*basis.y,p.y,p.x*basis.y+p.z*basis.x);
}
void gorgePocket(vec3 ray,float dist,vec3 centre,vec3 radius,vec2 basis,
                 float opacity,float seed,inout vec3 air,inout float trans){
  vec3 q=alongValley(eye-centre,basis)/radius;
  vec3 v=alongValley(ray,basis)/radius;
  float a=dot(v,v),b=dot(v,q),c=dot(q,q)-1.;
  float det=b*b-a*c;
  if(det<=0.)return;
  float d=sqrt(det);
  vec2 hit=vec2(max(0.,(-b-d)/a),min(dist,(-b+d)/a));
  float run=max(0.,hit.y-hit.x);
  if(run<=0.)return;

  // A few ordered extinction samples instead of a tinted ripple at a
  // single world point. Pull each strand along the bend in the real valley.
  float delta=run/3.;
  float phase=pow(clamp(.50+.50*dot(sun,ray),0.,1.),2.7);
  vec3 diffuse=vec3(.406,.547,.629),sunlit=vec3(.644,.725,.757);
  for(int i=0;i<3;i++){
    float t=hit.x+(float(i)+.5)*delta;
    vec3 local=q+v*t;
    vec2 ribbon=local.xz*vec2(.24,.30)+vec2(seed,time*.0017);
    float curl=n(ribbon*vec2(1.60,2.09)+vec2(.21,local.y*.025));
    float wisps=n(ribbon*vec2(2.91,4.03)+vec2(local.y*.034,1.901));
    float billow=.58*n(ribbon)+.29*curl+.13*wisps;
    float falloff=smoothstep(.012,.98,1.-dot(local,local));
    float density=falloff*smoothstep(.23,.78,billow+.065*local.y);
    float shade=smoothstep(-.65,.53,local.y+(billow-.5)*.78);
    vec3 lit=mix(diffuse,sunlit,shade*(.76+.24*phase));
    float part=1.-exp(-delta*density*opacity);
    air+=trans*part*lit;
    trans*=1.-part;
  }
}
vec3 overGorge(vec3 color,vec3 ray,float dist){
  if(dist<87.||eye.z<490.||ray.z<.26||ray.y>.027)return color;
  vec3 air=vec3(0.);float trans=1.;
  ${pocketsGLSL}
  float envelope=smoothstep(88.,155.,dist)*smoothstep(.26,.45,ray.z)
    *(1.-smoothstep(-.014,.027,ray.y))*smoothstep(490.,533.,eye.z);
  return mix(color,air+color*trans,envelope);
}
float bankNoise(vec3 p){
  // Vary density over true 3-D smooth slices. Explicit mip levels keep
  // sky and mountain-edge samples identical despite different derivatives.
  float y=floor(p.y),u=fract(p.y);
  vec2 at=p.xz+y*vec2(.176,.349);
  return mix(textureLod(grain,at,1.75).r,
             textureLod(grain,at+vec2(.176,.349),1.75).r,
             u*u*(3.-2.*u));
}
vec4 cloudShoulder(vec3 ray,float dist,vec3 centre,vec3 radius,float salt){
  vec2 hit=vapourInterval(ray,dist,centre,radius);
  if(hit.y<=hit.x)return vec4(0.);
  float run=(hit.y-hit.x)/5.;
  vec3 mixed=vec3(0.);
  float rest=1.;
  for(int i=0;i<5;i++){
    vec3 p=eye+ray*(hit.x+(float(i)+.50)*run);
    vec3 local=(p-centre)/radius;
    vec3 at=p*vec3(.0048,.0068,.0044)+vec3(time*.00051,salt*.44,salt);
    // Rotate the noise coordinates so the columnar slices cannot line
    // up as streaks along world vertical. Still use the existing grain.
    at=mat3(.879,-.376,.293,.457,.847,-.269,-.147,.370,.918)*at;
    float wide=bankNoise(at);
    float fold=bankNoise(at*vec3(2.73,2.53,2.89)+vec3(.37,wide*.29,.46));
    float bulk=.69*wide+.31*fold;
    float envelope=cloudLobeEnvelope(local,salt);
    if(envelope<=.006)continue;
    float grain=bankNoise(at*vec3(4.62,4.14,4.79)+vec3(.58,fold*.43,.13));
    float sculpted=cloudBillowDensity(envelope,wide,fold,grain);
    float softBank=smoothstep(.064,.64,envelope*.86+.76*(bulk-.51))*smoothstep(.012,.38,envelope);
    float density=mix(softBank,sculpted,.62);
    if(density<.002)continue;
    float phase=pow(clamp(.50+.50*dot(sun,ray),0.,1.),2.5);
    vec3 illuminate=cloudBillowLighting(envelope,local.y,bulk,density,grain,phase);
    float a=1.-exp(-run*density*.0128);
    mixed+=rest*a*illuminate;
    rest*=1.-a;
  }
  return vec4(mixed,1.-rest);
}
vec3 ridgeClouds(vec3 color,vec3 dir,float dist){
  if(openness<.46||dir.z<.12||dir.y<.014||dir.y>.72||dist<282.)return color;
  // Separate banks at the far crest and high above each side of the
  // valley. They share real terrain depth; the opening between banks
  // leaves the distant peak and the glint of the river readable.
  vec4 far=cloudShoulder(dir,dist,vec3(169.+time*.13,207.,1628.),
                         vec3(158.,23.,139.),.49);
  vec4 west=cloudShoulder(dir,dist,vec3(-235.+time*.19,182.,963.),
                          vec3(148.,71.,148.),.26);
  vec4 east=cloudShoulder(dir,dist,vec3(278.+time*.14,219.,1022.),
                          vec3(153.,89.,123.),.68);
  vec4 detached=cloudShoulder(dir,dist,vec3(-48.+time*.11,238.,1359.),
                          vec3(68.,25.,77.),.81);
  float ready=smoothstep(.46,.96,openness)*smoothstep(.014,.043,dir.y)
    *smoothstep(.12,.37,dir.z)*smoothstep(283.,364.,dist)
    *(1.-smoothstep(.57,.72,dir.y));
  // On silhouettes, letting some light through reveals exactly the
  // geometry of the remaining slope instead of erasing a landmark.
  float bank=ready*(.43+.52*smoothstep(.041,.21,dir.y));
  color=mix(color,far.rgb+color*(1.-far.a),ready*.80);
  color=mix(color,detached.rgb+color*(1.-detached.a),ready*.81);
  color=mix(color,west.rgb+color*(1.-west.a),bank);
  return mix(color,east.rgb+color*(1.-east.a),bank*.85);
}
`;
