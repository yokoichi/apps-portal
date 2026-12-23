// A continuous leaf tissue field. World texture plus the shoot's
// longitudinal UV support local variation without another texture read.
import {smooth} from './trail.js?v=7'
export function treeLeafTissue(t,age,damp,underside){
 const young=smooth(.27,.90,.49*t+.51*age)
 const veil=.19+young*.63
 const glaze=(.32+.68*damp)*(.37+.63*young)
 const roughness=.72-.30*glaze+(underside?.085:0)
 return {veil,roughness,gloss:(.064+.147*glaze)*(underside?.45:1)}
}
// The authored instance tone includes the age of each individual blade.
// Keep it as a persistent pigment difference even after sampling cuticle.
export function leafMaturity(instance,grain,coarse){
 const age=smooth(.58,.91,.86*instance+.09*grain+.05*coarse)
 return [.72+.36*age,.79+.29*age,.76+.18*age]
}
// Branching lateral veins from the longitudinal midrib. Curvature is
// stable in leaf UVs and opposite leaf halves are subtly asymmetric.
export function leafVeinCoordinate(u,v){
 const side=Math.abs(u-.5)*2
 return 7.1*v-(.45+.34*side)*side+.065*Math.sin(v*17.3+u*6.3)*side
}
export const treeLeafTissueGLSL=`
vec3 leafMaturity(float instance,float grain,float coarse){
 float age=smoothstep(.58,.91,.86*instance+.09*grain+.05*coarse);
 return vec3(.72,.79,.76)+vec3(.36,.29,.18)*age;
}
vec2 leafVeinFinish(vec2 uv,float distance,float cell){
 float width=abs(uv.x-.5)*2.;
 float t=7.1*uv.y-(.45+.34*width)*width+.065*sin(uv.y*17.3+uv.x*6.3)*width;
 float aa=clamp(fwidth(t),.021,.13);
 float taper=smoothstep(.05,.17,width)*(1.-smoothstep(.80,1.,width))*
   smoothstep(.07,.21,uv.y)*(1.-smoothstep(.78,.99,uv.y));
 float lateral=(1.-smoothstep(.025,.064+aa,abs(fract(t)-.5)))*taper;
 float detail=(1.-smoothstep(5.,11.,distance));
 float branch=t*2.+width*.62+.19*sin(width*4.9+uv.y*9.8);
 float tiny=(1.-smoothstep(.022,.061+aa*2.,abs(fract(branch)-.5)))*taper*
   smoothstep(.22,.45,width)*smoothstep(.31,.67,cell);
 return vec2(lateral,tiny)*detail;
}
vec3 treeLeafTissue(float t,float age,float damp,bool underside){
 float young=smoothstep(.27,.90,.49*t+.51*age);
 float veil=.19+young*.63;
 float glaze=(.32+.68*damp)*(.37+.63*young);
 return vec3(veil,.72-.30*glaze+(underside?.085:0.),(.064+.147*glaze)*(underside?.45:1.));
}
`
