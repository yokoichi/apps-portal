// Secondary cluster scale on actual crown geometry. Use the existing
// Blender-authored height/occlusion bake, not unrelated photo pixels.
import {smooth} from './trail.js?v=7'
export const crownMosaicWeight=(kind,dist,above)=>kind===48?.86*(1-smooth(62,150,dist))*(1-smooth(.65,.96,above)):0
export const crownMosaicGLSL=`
float crownMosaicWeight(int kind,float dist,float above){
 return kind==48?.86*(1.-smoothstep(62.,150.,dist))*(1.-smoothstep(.65,.96,above)):0.;
}
vec3 crownMosaic(vec4 clump,vec4 fine,float sun,float weight){
 float depth=smoothstep(.25,.68,.57*clump.a+.43*clump.r);
 float gap=(1.-smoothstep(.25,.54,clump.a))*(1.-smoothstep(.26,.61,fine.r));
 float crest=smoothstep(.32,.73,.54*clump.r+.46*clump.a)*smoothstep(.26,.74,fine.r);
 // The same leaf groups receive different light on the humid slopes:
 // recesses are cooler and fine top edges take a small warm reflection.
 vec3 leaf=mix(vec3(.62,.77,.82),vec3(1.25,1.23,1.00),depth);
 leaf*=mix(vec3(1.),vec3(.57,.72,.78),gap*.62);
 leaf*=mix(vec3(1.),vec3(1.35,1.33,1.13),crest*(.39+.61*sun)*.65);
 return mix(vec3(1.),leaf,weight);
}
`;
