// The white ribbons are only where the existing small stream accelerates
// over its three molded elevation breaks. No new water or wake geometry.
import {smooth} from './trail.js?v=7'
const bands=[[270.04,270.27,270.72,271.03],[277.97,278.17,278.65,278.85],[279.93,280.15,280.63,280.84]]
export const rillWhitewaterWeight=(z,u,slope)=>{
 const bank=1-smooth(.37,.91,Math.abs(u))
 const drop=Math.max(...bands.map(([a,b,c,d])=>smooth(a,b,z)*(1-smooth(c,d,z))))
 return drop*bank*smooth(.022,.085,slope)
}
// Foam must break in both directions, so the exposed falls never look
// like evenly spaced parallel boards across the tiny channel.
export const rillBrokenFoam=(ribbon,clear,coarse,fine)=>ribbon*clear*(.055+.49*smooth(.41,.79,.64*coarse+.36*fine)+.115*smooth(.59,.86,fine))
export const rillWhitewaterGLSL=`
float rillBrokenFoam(float ribbon,float clear,float coarse,float fine){
 return ribbon*clear*(.055+.49*smoothstep(.41,.79,.64*coarse+.36*fine)+.115*smoothstep(.59,.86,fine));
}
float rillWhitewater(float z,float u,float slope){
 float bank=1.-smoothstep(.37,.91,abs(u));
 float drop=0.;
 ${bands.map(([a,b,c,d])=>"drop=max(drop,smoothstep("+a+","+b+",z)*(1.-smoothstep("+c+","+d+",z)));").join("")}
 return drop*bank*smoothstep(.022,.085,slope);
}
`
