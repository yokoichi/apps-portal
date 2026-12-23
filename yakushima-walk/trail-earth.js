// Rain-darkened humus and leaf dust on the walked forest floor.
// Blend across the real edge of the compacted path without making the
// entire moss glade one flat brown ribbon or modifying its ground mesh.
import {smooth} from './trail.js?v=7'
export const treadEarthWeight=(d,z,dist)=>
 smooth(250,268,z)*(1-smooth(313,335,z))*(1-smooth(14,27,dist))*
 (1-smooth(1.35,1.82,Math.abs(d)))
export const trailEarthGLSL=`
float treadEarthWeight(float d,float z,float distance){
  return smoothstep(250.,268.,z)*(1.-smoothstep(313.,335.,z))*
    (1.-smoothstep(14.,27.,distance))*(1.-smoothstep(1.35,1.82,abs(d)));
}
vec3 wetForestEarth(vec3 p,float d,vec4 tile,vec4 fine,float coarse,out float damp,out float mossTongue){
  vec2 at=vec2(p.x*.73+p.z*.169,p.z*.31-p.x*.228);
  float humusPatch=n(at*.63+vec2(.87,.22));
  float crumb=.53*tile.g+.32*fine.r+.15*coarse;
  float edge=smoothstep(.68,1.19,abs(d)+.25*(humusPatch-.50)+.14*(crumb-.50));
  damp=smoothstep(.24,.73,.59*humusPatch+.24*coarse+.17*tile.b)*(.47+.53*crumb);
  float sand=smoothstep(.26,.80,.39*fine.r+.33*crumb+.28*tile.r);
  vec3 rich=mix(vec3(.136,.103,.067),vec3(.288,.238,.169),sand);
  vec3 leafFibre=mix(vec3(.247,.175,.107),vec3(.449,.340,.223),sand);
  mossTongue=edge*smoothstep(.45,.80,.58*humusPatch+.29*crumb+.13*fine.g);
  return mix(leafFibre,rich,.37+.58*damp);
}
`;
