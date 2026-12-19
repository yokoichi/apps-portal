// In close views dull moisture and fine patina mostly collect between
// the rope strands. It remains galvanized steel, not exposed orange iron.
import {smooth} from './trail.js?v=7'
export function wireWeathering(u,along,distance,grain,grime){
 const crevice=.5+.5*Math.cos(Math.PI*2*(u*6+along*11.36))
 const driven=smooth(.23,.80,grain*.55+grime*.45)
 return (1-smooth(2.7,6.8,distance))*driven*(.67+.33*crevice)
}
export const bridgeWireGLSL=`
float weatherBridgeWire(float crevice,float distanceToWire,float grain,float grime){
 float driven=smoothstep(.23,.80,grain*.55+grime*.45);
 return (1.-smoothstep(2.7,6.8,distanceToWire))*driven*(.67+.33*crevice);
}
`
