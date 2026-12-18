// Wet granite by the approach uses the same river height/offset as the
// short initial creek. Nothing here moves the mesh or the actual water.
import {path,floor,smooth} from './trail.js?v=7'
const CENTRE=-4.75,EDGE=3.04,CURVE=.75,CUT=.23
export function entryWetShore(x,y,z){
 if(z< -6||z>46)return {lower:0,free:Infinity}
 const centre=path(z)+CENTRE+CURVE*Math.sin(z*.17-1)
 const width=EDGE+.32*Math.sin(z*.225)
 const water=floor(z)-1.08-CUT*Math.sin(z*.36)+.07*Math.sin(z*1.6)
 const r=Math.abs(x-centre)-width
 const free=y-water
 const side=(1-smooth(.40,2.66,r))*smooth(1.24,2.36,Math.abs(x-path(z)))*(1-smooth(40,46,z))
 return {lower:side*(1-smooth(.041,1.13,free)),free}
}
export const entryWetRockGLSL=`
float entryRockWetness(vec3 p,float grainOffset,vec3 normal,out float mineralEdge,out float trickle){
  mineralEdge=0.;trickle=0.;
  if(p.z< -6.||p.z>46.)return 0.;
  float z=p.z,w=smoothstep(22.,53.,z);
  float edgePath=(4.*sin(z*.071)-1.65*sin(z*.139)+6.*sin(z*.034))*(1.-smoothstep(17.,53.,z));
  float centre=edgePath+(${CENTRE})+${CURVE}*sin(z*.17-1.);
  float corridor=abs(p.x-edgePath);
  float width=${EDGE}+.32*sin(z*.225);
  float water=mix(.062*z,2.28,w)-1.08-${CUT}*sin(z*.36)+.07*sin(z*1.6);
  float bank=abs(p.x-centre)-width;
  float wetEdge=(1.-smoothstep(.40,2.66,bank))*smoothstep(1.24,2.36,corridor)* (1.-smoothstep(40.,46.,z));
  if(wetEdge<.002)return 0.;
  float mark=p.y-water+.27*(grainOffset-.5);
  vec2 along=vec2(p.x*.419+p.z*.243,p.y*.31-p.z*.084);
  float gray=n(along+vec2(.05,.38));
  float drip=n(vec2(along.x*2.26,along.y*.69+.17*gray));
  float frost=smoothstep(.38,.81,.59*gray+.41*drip);
  float wet=wetEdge*(1.-smoothstep(.041,1.13,mark));
  float stripe=(1.-smoothstep(.094,.319,abs(mark-.115+.13*(gray-.5))));
  float face=1.-smoothstep(.37,.91,normal.y);
  mineralEdge=wetEdge*stripe*(.14+.86*frost);
  trickle=wetEdge*face*smoothstep(.52,.78,drip)*(1.-smoothstep(.31,2.46,mark));
  return wet*(.65+.35*frost);
}
`
