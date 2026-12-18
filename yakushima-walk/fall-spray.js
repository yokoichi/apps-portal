// Sources follow the small landing ledges of the original Hiryu mesh.
// They do not change the water, rock heights or gameplay collision.
import {random} from './world.js?v=19'
export const SOURCES=Object.freeze([
  [-2.56,1.09,37.18],[-4.94,2.31,40.0],[-7.03,2.77,40.89],
  [-6.68,3.69,43.81],[-8.58,3.68,42.08]
].map(Object.freeze))
export const nearCascadeSpray=z=>z>20&&z<69
export function cascadeSpray(high){
  const rng=random(994861),vertices=[],indices=[],count=high?46:24
  for(let k=0;k<SOURCES.length;k++){
    const [x,y,z]=SOURCES[k]
    for(let i=0;i<count;i++){
      const dir=(rng()-.5)*.68,along=.25+.43*rng()
      const p=[x+(rng()-.5)*.38,y+.024+rng()*.065,z+(rng()-.5)*.29]
      const velocity=[.74*along+dir,.65+rng()*.86,-.67*along+dir*.64]
      const size=.0087+rng()**1.8*.0183,phase=rng(),base=vertices.length/10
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
void main(){
  float t=fract(.96*time+properties.y);
  float span=.37+.23*properties.y,u=t*span;
  vec3 p=source+startVelocity*u+vec3(.0,-3.36*u*u,.0);
  local=properties.zw;
  vec3 delta=p-eye;
  float range=length(delta),z=dot(delta,forward);
  float lifespan=smoothstep(.02,.13,t)*(1.-smoothstep(.59,.91,t));
  float farFade=1.-smoothstep(9.0,17.5,range);
  alpha=lifespan*farFade*(.22+.26*properties.y);
  float size=properties.x*(1.07+.32*t);
  float vert=1.0+.60*abs(startVelocity.y-6.72*u);
  p+=rightDir*local.x*size+upDir*local.y*size*vert;
  delta=p-eye;z=dot(delta,forward);
  gl_Position=vec4(dot(delta,rightDir)*lens.x,dot(delta,upDir)*lens.y,z*1.000042-.11999,z);
}`
export const sprayFragment=`#version 300 es
precision highp float;
in vec2 local;
in float alpha;
out vec4 pixel;
void main(){
  float r=dot(local,local);
  float a=(1.-smoothstep(.24,1.,r))*alpha;
  if(a<.011)discard;
  vec3 ice=mix(vec3(.537,.656,.655),vec3(.81,.876,.84),1.-r);
  pixel=vec4(ice,a);
}`
