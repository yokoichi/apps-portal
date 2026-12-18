import {band,smooth} from './trail.js?v=7'
const stone=new Set([1,8,26,76])
export function fordFinishWeight(kind,distance,z){
 return stone.has(kind)?band(123,130,138,143,z)*(1-smooth(13,28,distance)):0
}
export const fordFinishGLSL=`
float fordStoneWeight(float z,float dist){
 return smoothstep(123.,130.,z)*(1.-smoothstep(138.,143.,z))*(1.-smoothstep(13.,28.,dist));
}
vec3 mineralFord(vec3 p,vec3 normal,vec4 fine,vec4 tile,float coarse,float height,out float chip,out float porous){
 vec2 face=vec2(p.x*.69+p.z*.58,p.y*1.13-p.z*.212);
 float shale=n(face*vec2(.412,.378)+vec2(.078,.125));
 float groove=n(face*vec2(1.29,.88)+.25*shale);
 float plate=smoothstep(.33,.75,.54*shale+.29*coarse+.17*tile.r);
 float rib=shale*.27+groove*.54+.19*fine.r;
 float seam=(1.-smoothstep(.026,.098,abs(rib-.493)))*(.33+.67*plate);
 float crystals=smoothstep(.55,.865,.38*fine.g+.32*tile.r+.30*groove);
 float exposed=smoothstep(.07,.83,normal.y+.12*plate);
 float iron=smoothstep(.21,.75,.56*coarse+.44*groove);
 vec3 charcoal=mix(vec3(.126,.171,.174),vec3(.393,.370,.316),plate);
 vec3 dry=mix(vec3(.311,.364,.338),vec3(.652,.578,.450),iron);
 float stepWet=(1.-smoothstep(.064,.88,height))*(.36+.64*smoothstep(.16,.82,shale));
 vec3 faceColour=mix(charcoal,dry,exposed*(1.-stepWet)*.74);
 vec3 crystalline=mix(vec3(.35,.354,.306),vec3(.70,.684,.587),exposed);
 faceColour=mix(faceColour,crystalline,crystals*.44*(1.-stepWet*.76));
 chip=seam*stepWet;
 porous=plate*(1.-.64*stepWet)+.17*groove;
 return faceColour*(1.-.34*seam);
}
`
