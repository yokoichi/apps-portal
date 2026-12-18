// The moss grove is roofed by a much taller canopy than the side shrubs.
// Its near-ground direct light has larger, softer holes than its leaves.
import {band,smooth} from './trail.js?v=7'
const HOLD=[263.5,273.0,306.0,321.80]
const GROVE_WIDTH=[3.20,5.94]
// The underlying sky access is still controlled by the shadow map;
// these wide, offset shapes carry the soft bounce beneath three gaps.
const POOLS=[
 [279.24,.64,1.63,2.40,-.31,.68],
 [285.48,-.54,1.41,2.77,.31,.94],
 [298.26,.59,1.95,3.51,-.175,.65],
 [309.17,-.89,2.02,4.74,.235,.72]
]

export function grovePenumbra(z,lateral,upward,nearSurface=true){
  return nearSurface?band(...HOLD,z)*(1-smooth(...GROVE_WIDTH,Math.abs(lateral)))*smooth(.07,.52,upward):0
}
export function groveFloorBounce(d,z){
  let weight=0
  for(const [at,x,w,l,angle,strength] of POOLS){
    const y=z-at,c=(d-x+angle*y)/w,h=y/l
    weight=Math.max(weight,strength*Math.exp(-(c*c+h*h)))
  }
  return weight
}
const f=x=>x.toFixed(4)
export const grovePenumbraGLSL=`
float grovePenumbra(vec3 p,vec3 n,int kind,vec2 uv) {
  bool isGround=kind==0||kind==8||kind==20||kind==52||kind==17||kind==21||kind==56||kind==57;
  if(!isGround||p.z<${HOLD[0]}||p.z>${HOLD[3]})return 0.;
  float glade=smoothstep(${HOLD[0]},${HOLD[1].toFixed(1)},p.z)*(1.-smoothstep(${HOLD[2].toFixed(1)},${HOLD[3]},p.z));
  float corridor=kind==0?(1.-smoothstep(${GROVE_WIDTH[0]},${GROVE_WIDTH[1]},abs(uv.x))):.72;
  return glade*corridor*smoothstep(.07,.52,n.y);
}
float groveFloorBounce(float z,float d,float shape){
  float floorLight=0.;
  ${POOLS.map(([z,d,w,l,k,s])=>`{
     float y=z-${f(z)};
     vec2 q=vec2((d-(${f(d)})+y*(${f(k)}))/${f(w)},y/${f(l)});
     floorLight=max(floorLight,${f(s)}*exp(-dot(q,q+vec2(.063*shape,0.))));
   }`).join('\n')}
  return floorLight;
}
`
