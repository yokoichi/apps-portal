import {band,smooth} from './trail.js?v=7'
import {treadOffset} from './forest-tread.js?v=20261219.2'

export function mossTreadWeight(d,z){
 return band(237,256,308,338,z)*(1-smooth(.64,1.38,Math.abs(d-treadOffset(d,z))))
}
export const mossTreadGLSL=`
// Soft soil both from dark humus and the pale grains still exposed on
// the higher dry crowns. It is not a homogeneous track of light gravel.
float shadedDirt(float d,float z){
 return smoothstep(237.,256.,z)*(1.-smoothstep(308.,338.,z))
  *(1.-smoothstep(.64,1.38,abs(d-treadOffset(d,z))));
}
vec3 wetMulch(vec3 p,float d,vec4 fine,vec4 tile,float coarse,out float damp,out float pockets){
 float seam=n(vec2(p.x*.84+.21*p.z,p.z*.107-.266*p.x)+vec2(.14*tile.r,.249));
 float loops=n(p.xz*vec2(2.10,.408)+vec2(.025,.17*seam));
 float sediment=smoothstep(.25,.81,.66*seam+.21*loops+.13*coarse);
 float tint=smoothstep(.21,.83,.57*fine.g+.25*tile.r+.18*loops);
 float leafDust=smoothstep(.52,.83,.58*fine.r+.33*tile.g+.09*seam);
 damp=smoothstep(.27,.79,.54*seam+.24*loops+.22*coarse)*(1.-.62*leafDust);
 pockets=smoothstep(.47,.77,.68*loops+.32*sediment)
  *smoothstep(.16,.48,abs(d))*(1.-smoothstep(.79,1.09,abs(d)));
 vec3 leafOre=mix(vec3(.199,.124,.077),vec3(.504,.394,.268),tint);
 vec3 ground=mix(vec3(.125,.116,.092),vec3(.352,.321,.243),tint);
 vec3 lit=mix(leafOre,ground,.38+.53*damp);
 return mix(lit,vec3(.458,.387,.254)*(.84+.23*leafDust),leafDust*.30);
}
`

// Watershed-shaped smears mark where runoff from the roots has moved
// tiny grains. They follow the tread in world coordinates, not the view.
// Local roots and the walking surface itself are not altered.
const rills=[
 [267.3,275.9,282.2,288.1,-.38,.112,.2],
 [277.3,282.5,290.7,296.1,.48,.138,2.4],
 [286.2,294.1,296.8,303.6,-.29,.139,3.2],
 [296.5,302.3,309.7,315.9,.41,.107,1.2],
]
const precise=v=>v.toFixed(4)
const rillCentre=(r,z)=>r[4]+.17*Math.sin(z*.32+r[6])+.052*Math.sin(z*.93+r[6]*2)
export function rainTrackBands(d,z){
 let a=0
 for(const r of rills){
  const w=band(r[0],r[1],r[2],r[3],z)
  const q=Math.abs(d-rillCentre(r,z))
  a=Math.max(a,w*(1-smooth(r[5]*.14,r[5]*2.1,q)))
 }
 return a
}
export const rainTrackGLSL=`
float oldGroveWetTrace(float d,float z){
 float wet=0.;
 ${rills.map(r=>`
   {float off=d-(${precise(r[4])}+.17*sin(z*.32+${precise(r[6])})+.052*sin(z*.93+${precise(r[6]*2)}));
   float width=${precise(r[5])};
   float feather=smoothstep(${precise(r[0])},${precise(r[1])},z)*(1.-smoothstep(${precise(r[2])},${precise(r[3])},z));
   wet=max(wet,feather*(1.-smoothstep(width*.14,width*2.1,abs(off))));}
 `).join('')}
 return wet;
}
`
