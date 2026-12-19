// Color multipliers on the already lit leaf planes, not an exposure or
// global film-grade change. Cedar interiors stay cooler than broad crowns.
const tone={
  needles: {old:[.69,.79,.92], tips:[1.04,1.07,.89]},
  evergreen: {old:[.89,.86,.74], tips:[1.13,1.051,.86]},
  mixed: {old:[.78,.84,.825], tips:[1.107,1.057,.878]},
  underside:[.92,.975,1.085],
  wet:[.95,.974,1.014]
}
const clamp=x=>Math.min(1,Math.max(0,x))
const linear=(a,b,t)=>a+(b-a)*t
export function canopyFinish(kind,age,damp,underside){
 const {old,tips}=kind===25?tone.needles:kind===40?tone.evergreen:tone.mixed
 const u=clamp(age),weather=clamp(damp)
 return old.map((a,i)=>linear(a,tips[i],u)*(underside?tone.underside[i]:1)*linear(1,tone.wet[i],weather))
}
const color=a=>'vec3('+a.map(v=>v.toFixed(3)).join(',')+')'
const expr=t=>'mix('+color(t.old)+','+color(t.tips)+',young)'
export const evergreenSurfaceGLSL=`
vec3 canopyFinish(int species,float young,float damp,bool underside){
 vec3 pigment=species==25?${expr(tone.needles)}:
                 species==40?${expr(tone.evergreen)}:${expr(tone.mixed)};
 pigment*=mix(vec3(1.),${color(tone.wet)},damp);
 return pigment*(underside?${color(tone.underside)}:vec3(1.));
}
`
