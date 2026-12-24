// Sources follow the small landing ledges of the original Hiryu mesh.
// They do not change the water, rock heights or gameplay collision.
import {random} from './world.js?v=20261224.3'
export const SOURCES=Object.freeze([
  [-3.186,1.101,38.418],[-3.742,1.640,39.114],[-4.756,2.574,39.787],
  [-7.242,5.121,42.370],[-8.601,6.444,43.950]
].map(Object.freeze))
// Tangents sampled on the exact five impact triangles, so a fan begins
// on the sloping water film rather than a centimetres-wide horizontal slab.
const SLOPE=[[-.520,.099],[-.884,.367],[-.910,-.145],[-.623,.584],[-.140,.219]]
export const nearCascadeSpray=z=>z>20&&z<69
export function cascadeSpray(high){
  const rng=random(994861),vertices=[],indices=[],count=high?46:24
  for(let k=0;k<SOURCES.length;k++){
    const [x,y,z]=SOURCES[k]
    for(let i=0;i<count;i++){
      const dir=(rng()-.5)*.44,along=.28+.51*rng()
      const dx=(rng()-.5)*.087,dy=.014+rng()*.019,dz=(rng()-.5)*.095
      const [ax,az]=SLOPE[k]
      const p=[x+dx,y+ax*dx+az*dz+dy,z+dz]
      const velocity=[.78*along+dir,.55+rng()*(k<3?1.01:.74),-.64*along+dir*.80]
      const size=.0085+rng()**1.95*.0166,phase=rng(),base=vertices.length/10
      for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]])
        vertices.push(...p,...velocity,size,phase,u,v)
      indices.push(base,base+1,base+2,base,base+2,base+3)
    }
  }
  return {vertices:new Float32Array(vertices),indices:new Uint32Array(indices)}
}
// A small number of wider, faint water-vapour lobes rise only from
// the same verified impact points; not a second waterfall or weather fog.
export function cascadeImpactVapour(high){
  const R=random(512698),vertices=[],indices=[]
  for(let k=0;k<SOURCES.length;k++){
    const [x,y,z]=SOURCES[k],count=k<2?(high?8:5):k===2?(high?7:4):(high?5+k%2:2)
    for(let j=0;j<count;j++){
      const dx=(R()-.5)*.072,dz=(R()-.5)*.077,[ax,az]=SLOPE[k]
      const p=[x+dx,y+ax*dx+az*dz+.034+.018*R(),z+dz]
      const speed=.19+.27*R(),velocity=[speed,.13+.16*R(),-.13-.19*R()]
      const span=.086+.125*R(),phase=R(),base=vertices.length/10
      for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]])
        vertices.push(...p,...velocity,span,phase,u,v)
      indices.push(base,base+1,base+2,base,base+2,base+3)
    }
  }
  return {vertices:new Float32Array(vertices),indices:new Uint32Array(indices)}
}
export function cascadeSprayWithVapour(high){
  const dry=cascadeSpray(high),mist=cascadeImpactVapour(high)
  const vertices=new Float32Array(dry.vertices.length+mist.vertices.length)
  const indices=new Uint32Array(dry.indices.length+mist.indices.length)
  vertices.set(dry.vertices);vertices.set(mist.vertices,dry.vertices.length)
  indices.set(dry.indices);indices.set(mist.indices.map(i=>i+dry.vertices.length/10),dry.indices.length)
  return {vertices,indices}
}
export const sprayVertex=`#version 300 es
precision highp float;
layout(location=0) in vec3 source;
layout(location=1) in vec3 startVelocity;
layout(location=2) in vec4 properties;
uniform vec3 eye,rightDir,upDir,forward;
uniform vec2 lens;
uniform float time;
out vec2 local;
out float alpha;
out float mist;
out float vapour;
out float seed;
void main(){
  float randomLife=fract(properties.y*79.245);
  vapour=step(.04,properties.x);seed=properties.y;
  float t=fract(mix(.84+.31*randomLife,.39+.22*randomLife,vapour)*time+properties.y);
  mist=1.-smoothstep(.009,.020,properties.x);
  float span=mix(.32+.26*randomLife+.10*mist,.84+.38*randomLife,vapour),u=t*span;
  float gravity=mix(mix(4.15,2.14,mist),.05,vapour);
  vec3 p=source+startVelocity*u+vec3(.094*mist,-gravity,.115*mist)*u*u;
  local=properties.zw;
  vec3 delta=p-eye;
  float range=length(delta),z=dot(delta,forward);
  float lifespan=smoothstep(.012,.112,t)*(1.-smoothstep(.52,.96,t));
  float farFade=1.-smoothstep(9.0,17.5,range);
  alpha=lifespan*farFade*mix((.19+.25*properties.y)*(1.-.32*mist),.048+.069*properties.y,vapour);
  float size=properties.x*(1.02+mix(.26+.72*mist,1.66,vapour)*t);
  vec3 velocity=startVelocity+vec3(.188*mist,-2.*gravity,.230*mist)*u;
  vec2 tangent=vec2(dot(velocity,rightDir),dot(velocity,upDir));
  float speed=length(tangent);
  vec2 along=tangent/(speed+.0001);
  along=speed>.025?along:vec2(0.,1.);
  vec2 across=vec2(along.y,-along.x);
  vec2 smear=size*(local.x*across+local.y*along*(1.+mix(.51*speed*(1.-.64*mist),.32,vapour)));
  p+=rightDir*smear.x+upDir*smear.y;
  delta=p-eye;z=dot(delta,forward);
  gl_Position=vec4(dot(delta,rightDir)*lens.x,dot(delta,upDir)*lens.y,z*1.000042-.11999,z);
}`
export const sprayFragment=`#version 300 es
precision highp float;
in vec2 local;
in float alpha;
in float mist;
in float vapour;
in float seed;
out vec4 pixel;
void main(){
  float r=dot(local,local);
  float a=(1.-smoothstep(mix(.16,.01,mist),1.,r))*alpha;
  if(vapour>.5){
    float fray=.78+.13*sin(local.x*7.7+seed*8.2+local.y*5.3)+.09*cos(local.y*9.4-local.x*4.2+seed*17.);
    a=pow(max(0.,1.-r),1.75)*alpha*fray;
  }
  if(a<mix(.009,.003,vapour))discard;
  vec3 ice=mix(vec3(.50,.60,.61),vec3(.78,.85,.83),(1.-r)*(1.-.71*mist));
  pixel=vec4(mix(ice,vec3(.71,.81,.78),vapour),a);
}`
