import {smooth} from './trail.js?v=7'
export const satsukiFinishAt=(z,distance)=>smooth(55,57,z)*(1-smooth(87,89,z))*(1-smooth(9,18,distance))
export const satsukiDeckGLSL=`
vec4 satsukiDeck(vec3 p,vec2 uv,vec3 normal,float dist,vec4 fine,vec4 tile){
 float weight=smoothstep(55.,57.,p.z)*(1.-smoothstep(87.,89.,p.z))*(1.-smoothstep(9.,18.,dist));
 if(weight<=.002||normal.y<.38)return vec4(0.);
 float curvature=abs(uv.x-.53)*2.;
 float heel=smoothstep(.22,.70,curvature);
 float plate=floor(p.z*4.+.49);
 float seed=fract(sin(plate*4.04+7.91)*3921.071);
 // Some wet boards remain in the shadow of both banks. Fibre follows
 // the real transverse grain and starts anew at the end of each plank.
 float broad=n(vec2(p.x*.83,p.z*.145+.11*seed));
 float drift=clamp(.57*tile.g+.27*fine.r+.16*seed,0.,1.);
 float rain=smoothstep(.34,.68,.52*broad+.21*drift+.27*heel);
 float spanFade=1.-smoothstep(.16,.62,abs(uv.y-.55));
 float pooled=smoothstep(.416,.745,.66*rain+.23*drift+.11*seed)*spanFade;
 float soft=1.-smoothstep(.013,.057,length(fwidth(uv)));
 float staple=.56*fine.g+.44*tile.r;
 float scuff=smoothstep(.51,.78,.64*staple+.36*drift)
  *(1.-smoothstep(.21,.66,curvature))*soft*(.5+.5*seed);
 return vec4(rain,pooled,scuff,weight);
}
`
