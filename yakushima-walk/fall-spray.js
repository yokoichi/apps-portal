// Sources follow the small landing ledges of the original Hiryu mesh.
// They do not change the water, rock heights or gameplay collision.
import {random} from './world.js?v=20261218.3'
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
void main(){
  float randomLife=fract(properties.y*79.245);
  float t=fract((.84+.31*randomLife)*time+properties.y);
  mist=1.-smoothstep(.009,.020,properties.x);
  float span=.32+.26*randomLife+.10*mist,u=t*span;
  float gravity=mix(4.15,2.14,mist);
  vec3 p=source+startVelocity*u+vec3(.094*mist,-gravity,.115*mist)*u*u;
  local=properties.zw;
  vec3 delta=p-eye;
  float range=length(delta),z=dot(delta,forward);
  float lifespan=smoothstep(.012,.112,t)*(1.-smoothstep(.52,.96,t));
  float farFade=1.-smoothstep(9.0,17.5,range);
  alpha=lifespan*farFade*(.19+.25*properties.y)*(1.-.32*mist);
  float size=properties.x*(1.02+(.26+.72*mist)*t);
  vec3 velocity=startVelocity+vec3(.188*mist,-2.*gravity,.230*mist)*u;
  vec2 tangent=vec2(dot(velocity,rightDir),dot(velocity,upDir));
  float speed=length(tangent);
  vec2 along=tangent/(speed+.0001);
  along=speed>.025?along:vec2(0.,1.);
  vec2 across=vec2(along.y,-along.x);
  vec2 smear=size*(local.x*across+local.y*along*(1.+.51*speed*(1.-.64*mist)));
  p+=rightDir*smear.x+upDir*smear.y;
  delta=p-eye;z=dot(delta,forward);
  gl_Position=vec4(dot(delta,rightDir)*lens.x,dot(delta,upDir)*lens.y,z*1.000042-.11999,z);
}`
export const sprayFragment=`#version 300 es
precision highp float;
in vec2 local;
in float alpha;
in float mist;
out vec4 pixel;
void main(){
  float r=dot(local,local);
  float a=(1.-smoothstep(mix(.16,.01,mist),1.,r))*alpha;
  if(a<.009)discard;
  vec3 ice=mix(vec3(.50,.60,.61),vec3(.78,.85,.83),(1.-r)*(1.-.71*mist));
  pixel=vec4(ice,a);
}`
