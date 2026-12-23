// A bounded, low-cost approximation of the viewing-angle behavior of
// porous moss: looking down into cavities is darker than across the
// illuminated fiber tips. No emission, no extra texture, no new mesh.
import {smooth,clamp} from './trail.js?v=7'
export function mossFiberResponse(coverage,distance,view,sun,beam,textureLight,wetness){
 const W=clamp(coverage,0,1)*(1-smooth(14,31,distance))
 const rim=(1-clamp(view,0,1))**1.65
 const ao=.71+.29*smooth(.21,.79,textureLight)
 const shade=1-W*(1-ao)*(1-rim)
 const wet=clamp(wetness,0,1)
 const wrap=Math.max(0,clamp((sun+.31)/1.31,0,1)-Math.max(0,sun))
 const scat=W*beam*wrap*(.65+.30*rim)*(.79+.21*wet)
 const tip=W*beam*rim*smooth(-.04,.7,sun)*(.12+.075*wet)*(.6+.4*smooth(.22,.78,textureLight))
 return [shade,scat,tip]
}
// Old wet shaded moss and exposed olive growth share the same physical
// leaf surface but not one identical green pigment. The phase follows
// broad existing ground fields, not a new texture or camera noise.
export function mossSpeciesTint(coarse,patch,wet,up){
 const t=smooth(.28,.77,.58*coarse+.42*patch+.12*up-.18*wet)
 return [.85+.30*t,1.01+.05*t,.97-.23*t]
}
export const mossFiberGLSL=`
vec3 mossSpeciesTint(float coarse,float pigmentPatch,float wet,float up){
 float t=smoothstep(.28,.77,.58*coarse+.42*pigmentPatch+.12*up-.18*wet);
 return vec3(.85,1.01,.97)+vec3(.30,.05,-.23)*t;
}
vec3 mossFiberResponse(float coverage,float distance,float view,float sun,float beam,float textureLight,float wetness){
 float W=clamp(coverage,0.,1.)*(1.-smoothstep(14.,31.,distance));
 float rim=pow(1.-clamp(view,0.,1.),1.65);
 float ao=.71+.29*smoothstep(.21,.79,textureLight);
 float shade=1.-W*(1.-ao)*(1.-rim);
 float wet=clamp(wetness,0.,1.);
 float wrap=max(0.,clamp((sun+.31)/1.31,0.,1.)-max(0.,sun));
 float scat=W*beam*wrap*(.65+.30*rim)*(.79+.21*wet);
 float tip=W*beam*rim*smoothstep(-.04,.7,sun)*(.12+.075*wet)*(.6+.4*smoothstep(.22,.78,textureLight));
 return vec3(shade,scat,tip);
}
`
