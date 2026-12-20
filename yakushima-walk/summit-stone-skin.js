import {smooth} from './trail.js?v=7'
export function summitStoneWeight(z,dist){
 return smooth(544,549,z)*(1-smooth(10,25,dist))
}
export const summitStoneGLSL=`
vec3 summitStoneBed(vec3 previous,vec2 surface,vec3 normal,vec4 fine, float weather,
    float rainfall,float grade,float z,float distanceToStone,out float lichen,out float seam){
  float near=smoothstep(544.,549.,z)*(1.-smoothstep(10.,25.,distanceToStone));
  vec2 strike=mat2(.809,.59,-.59,.809)*surface;
  float bend=.19*n(strike*vec2(.51,.31))-.096;
  float strata=n(vec2((strike.x+bend)*.52,strike.y*.136+.39));
  float layer=n(strike*vec2(.89,.49)+vec2(.07,.12));
  float breakline=abs(strata-.503-.079*(layer-.50));
  seam=(1.-smoothstep(.029,.122,breakline))*smoothstep(.26,.68,.56*layer+.44*weather);
  float flake=smoothstep(.54,.85,.57*fine.r+.31*layer+.12*strata);
  float mineral=smoothstep(.28,.78,.71*layer+.29*fine.b);
  vec3 slate=mix(vec3(.181,.221,.222),vec3(.607,.594,.551),mineral);
  slate*=mix(vec3(1.096,1.034,.955),vec3(.77,.83,.91),rainfall*.82);
  float junction=(1.-smoothstep(.035,.135,abs(layer-.616)))*smoothstep(.29,.79,weather);
  slate*=1.-.18*junction*(.64+.36*rainfall);
  slate=mix(slate,vec3(.775,.755,.685),seam*(.56+.40*flake));
  slate-=vec3(.049,.034,.024)*smoothstep(.47,.85,rainfall)*flake;
  float rim=(1.-smoothstep(.54,.91,normal.y))*.79+.12;
  lichen=near*rim*smoothstep(.62,.86,.54*layer+.27*flake+.19*fine.g)*(1.-seam*.82);
  seam*=near;
  return mix(previous,slate,near*(.55+.31*grade));
}
`;
