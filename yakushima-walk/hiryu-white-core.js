import {smooth} from './trail.js?v=7'
// Field reference: the narrow granite slot carries a bright aerated
// core, translucent capillary fringes and the dark emerald plunge pool.
// Same resolved current, water geometry and route.
export const hiryuWhiteCore=(d,t,slope,side,rain)=>side||rain?0:
 (1-smooth(.34,1.02,Math.abs(d)))*smooth(.12,.29,t)*(1-smooth(.76,.93,t))*smooth(.07,.31,slope)
export const hiryuPoolTint=(depth,body)=>smooth(.22,.70,depth)*body
export const hiryuWhiteCoreGLSL=`
float hiryuWhiteCore(float d,float t,float slope,bool side,bool rain){
 if(side||rain)return 0.;
 return (1.-smoothstep(.34,1.02,abs(d)))*smoothstep(.12,.29,t)*
 (1.-smoothstep(.76,.93,t))*smoothstep(.07,.31,slope);
}
float hiryuPoolTint(float depth,float body){return smoothstep(.22,.70,depth)*body;}
`;
