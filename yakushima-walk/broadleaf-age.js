// Rare aging evergreen leaves remain attached to the actual broadleaf
// shoot. Their age is one stable material per whole authored blade, not
// random green/brown pixel noise and not an autumnal forest color grade.
import {smooth,clamp} from './trail.js?v=7'
export function senescentLeaf(origin,variant,tone){
 const [x,y,z]=origin
 if(z<122||z>419)return false
 let h=(Math.imul(Math.round(x*9613),1597334677)^Math.imul(Math.round(y*6151),3812015801)^Math.imul(Math.round(z*8077),2246822519)^Math.imul(variant+1,3266489917))>>>0
 h=Math.imul(h^(h>>>16),2246822519)>>>0;h=Math.imul(h^(h>>>13),3266489917)>>>0;h=(h^(h>>>16))>>>0
 return h/4294967296<(.035+.020*(1-clamp(tone,0,1)))
}
export function ageBroadleaf(u,v,cell,coarse){
 const edge=smooth(.25,.50,Math.abs(u-.5))
 const tip=smooth(.53,.96,v)
 const dry=smooth(.38,.78,.64*cell+.36*coarse)
 const margin=clamp(edge*(.21+.49*dry)+tip*(.12+.31*dry),0,.85)
 const pigment=[.31+.26*margin,.37-.10*margin,.137-.033*margin]
 return [...pigment,margin]
}
export const broadleafAgeGLSL=`
vec4 agedBroadleaf(vec2 uv,float cell,float coarse){
 float edge=smoothstep(.25,.50,abs(uv.x-.5));
 float tip=smoothstep(.53,.96,uv.y);
 float dry=smoothstep(.38,.78,.64*cell+.36*coarse);
 float m=clamp(edge*(.21+.49*dry)+tip*(.12+.31*dry),0.,.85);
 return vec4(.31+.26*m,.37-.10*m,.137-.033*m,m);
}
`
