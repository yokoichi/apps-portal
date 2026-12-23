// The exposed shelf under the side snag is weathered granite and
// thin root soil. Do not recolor the central Taikoiwa standing slab.
import {smooth} from './trail.js?v=7'
export function snagShoulderWeight(x,z,d){
 return smooth(4.5,7.3,-x)*(1-smooth(15.8,22.5,-x))*
    smooth(554.0,558.3,z)*(1-smooth(572.,578.,z))*(1-smooth(24.,38.,d))
}
export const summitSideGraniteGLSL=`
float snagShoulderWeight(vec3 p,float d){
 return smoothstep(4.5,7.3,-p.x)*(1.-smoothstep(15.8,22.5,-p.x))*
    smoothstep(554.,558.3,p.z)*(1.-smoothstep(572.,578.,p.z))*(1.-smoothstep(24.,38.,d));
}
vec3 snagSideGranite(vec3 p,vec3 normal,vec4 fine,vec4 tile,float coarse,out float moss,out float damp){
 vec2 cut=vec2(p.x*.83+p.z*.44-p.y*.15,p.y*.88+p.z*.19-p.x*.27);
 float fold=n(cut*vec2(.53,.25)+vec2(.19,.27));
 float plates=n(cut*vec2(.71,1.3)+vec2(.37*fold,.09));
 float joint=(1.-smoothstep(.025,.105,abs(plates-.52)))*smoothstep(.28,.68,fold);
 float weather=smoothstep(.26,.83,.51*fold+.35*coarse+.14*fine.r);
 vec3 lightStone=mix(vec3(.205,.218,.201),vec3(.67,.650,.585),weather);
 lightStone=mix(lightStone,vec3(.22,.25,.24),joint*.66);
 float films=smoothstep(.34,.75,.61*plates+.39*tile.g);
 damp=films*(.31+.55*(1.-smoothstep(.16,.80,normal.y)));
 moss=smoothstep(.45,.76,.49*fold+.31*coarse+.20*fine.r+.18*max(normal.y,0.));
 moss*=.40+.44*smoothstep(.1,.8,normal.y);
 return lightStone*mix(vec3(1.),vec3(.73,.82,.81),damp*.61);
}
`
