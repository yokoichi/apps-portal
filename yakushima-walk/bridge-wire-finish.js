// In close views dull moisture and fine patina mostly collect between
// the rope strands. It remains galvanized steel, not exposed orange iron.
import {smooth} from './trail.js?v=7'
export function wireWeathering(u,along,distance,grain,grime){
 const crevice=.5-.5*Math.cos(Math.PI*2*(u*6+along*11.36))
 const driven=smooth(.23,.80,grain*.55+grime*.45)
 return (1-smooth(2.7,6.8,distance))*driven*(.67+.33*crevice)
}
// Correct helical cross-section: the groove is halfway between strand
// crowns, rather than cancelling the highlight on the same angular phase.
export function wireBraidProfile(strand){
 const f=strand-Math.floor(strand),roll=.5+.5*Math.cos(Math.PI*2*f)
 return {roll,trench:1-smooth(.040,.181,Math.abs(f-.50))}
}
export const bridgeWireGLSL=`
vec2 wireBraidProfile(float strand){
 float f=fract(strand);
 float roll=.5+.5*cos(6.283185*f);
 float trench=1.-smoothstep(.040,.181,abs(f-.50));
 return vec2(roll,trench);
}

float weatherBridgeWire(float roll,float distanceToWire,float grain,float grime){
 float driven=smoothstep(.23,.80,grain*.55+grime*.45);
 return (1.-smoothstep(2.7,6.8,distanceToWire))*driven*(1.-.33*roll);
}
`
