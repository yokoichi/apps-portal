import {smooth} from './trail.js?v=7'
// Near alpha-card clusters should retain chlorophyll even in diffuse
// light. The almost gray, broad planar highlight is not a leaf pigment.
// Keep the original luminous backlit tips and distant atmospheric veil.
export const paleCardWeight=(kind,d,g,r,b,mist)=>{
 if(kind!==25&&kind!==40&&kind!==6)return 0
 return smooth(.25,.48,g)*(1-smooth(.04,.18,g-Math.max(r,b)))*
   (1-smooth(10,26,d))*(1-smooth(.35,.76,mist))*(kind===25?1:kind===6?.87:.64)
}
export const needlePigmentGLSL=`
float paleCardWeight(int k,float d,vec3 col,float mist){
 if(k!=25&&k!=40&&k!=6)return 0.;
 return smoothstep(.25,.48,col.g)*(1.-smoothstep(.04,.18,col.g-max(col.r,col.b)))*
   (1.-smoothstep(10.,26.,d))*(1.-smoothstep(.35,.76,mist))*(k==25?1.:k==6?.87:.64);
}
`;
