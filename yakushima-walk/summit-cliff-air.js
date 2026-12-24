// The real DEM's close rock wall receives reflected cool valley light;
// exposed stone, moist crevices and vegetation stay slope-linked rather
// than scattered as floating round crowns. No height or silhouette edits.
import {smooth} from './trail.js?v=7'
export function cliffWallWeight(d,y,slope,forward,openWater){
 return smooth(12,19,d)*(1-smooth(40,70,d))*(1-smooth(.35,.78,slope))*
 (1-smooth(51,61,y))*smooth(.11,.28,forward)*(1-openWater)
}
export function cliffLedgeShade(slope,field,rock){
 return smooth(.23,.47,slope)*(1-smooth(.67,.84,slope))*smooth(.33,.71,.55*field+.45*rock)
}
export const summitCliffAirGLSL=`
float cliffWallWeight(float d,float y,float slope,float forward,float openWater){
 return smoothstep(12.,19.,d)*(1.-smoothstep(40.,70.,d))*(1.-smoothstep(.35,.78,slope))*
 (1.-smoothstep(51.,61.,y))*smoothstep(.11,.28,forward)*(1.-openWater);
}
float cliffLedgeShade(float slope,float field,float rock){
 return smoothstep(.23,.47,slope)*(1.-smoothstep(.67,.84,slope))*smoothstep(.33,.71,.55*field+.45*rock);
}
`
