// Japanese cedar has small awl-shaped, relatively thick needles along
// spiral branchlets. Unlike a broad leaf, the needle is waxy along one
// longitudinal keel, and does not have a fan of visible cross-veins.
import {leafFlex} from './leaf-motion.js?v=20261220.1'
export const NEEDLE_KIND=86,NEEDLE_FLEX=.42
export const needleFlex=(x,y,z,tip,time)=>leafFlex(x,y,z,tip,time).map(v=>NEEDLE_FLEX*v)
export const cedarNeedleGLSL=`
vec3 cedarNeedlePigment(vec2 uv,vec4 tile,vec4 fine,float coarse,float instance,
 out float wax,out float age,out float ridge){
 age=smoothstep(.37,.87,.68*instance+.19*tile.g+.13*coarse);
 ridge=(1.-smoothstep(.012,.084,abs(uv.x-.5)))*smoothstep(.05,.31,uv.y);
 float pores=smoothstep(.31,.71,.59*fine.r+.41*tile.g);
 float sheath=(1.-smoothstep(.04,.21,uv.y))*.32;
 vec3 mature=mix(vec3(.041,.129,.080),vec3(.139,.279,.132),pores);
 vec3 young=mix(vec3(.117,.243,.112),vec3(.292,.427,.178),pores);
 vec3 body=mix(mature,young,age*.82);
 body*=.84+.16*smoothstep(.05,.91,uv.y);
 body=mix(body,vec3(.243,.322,.108),ridge*.22);
 body=mix(body,vec3(.113,.157,.074),sheath);
 wax=smoothstep(.25,.74,.47*tile.b+.37*fine.g+.16*age);
 return body*(.91+.19*pores);
}
`;
