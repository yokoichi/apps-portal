// The above-water crest of the small mossy cascade should read as
// rounded damp granite. Leave all existing submerged edge vertices.
import {seepBed,seepActive} from './moss-seep.js?v=20261224.2'
import {smooth} from './trail.js?v=7'
export function seepRockAllowance(z,d,r,detail,seat,rim){
 if(!seepActive(z)||z<264.2||z>282.7||r<.26||detail<9||rim<.8||
    (seat!=='rockbank'&&seat!=='outcrop'))return false
 const {x,width,fade}=seepBed(z)
 return fade>.45&&Math.abs(d-x)<width+.36
}
export function roundedRillBoulderWeight(z,h){
 return smooth(.065,.23,h-seepBed(z).level)
}
export const rillGraniteGLSL=`
float rillGraniteLevel(float z){
 return 21.12+1.49*(z-262.7)/21.4
   +.30*smoothstep(270.04,271.,z)+.26*smoothstep(277.97,278.81,z)+.30*smoothstep(279.93,280.81,z);
}
float rillGraniteBand(vec3 p,float d){
 return smoothstep(264.1,266.4,p.z)*(1.-smoothstep(281.1,283.1,p.z))
   *smoothstep(2.24,2.95,d)*(1.-smoothstep(5.6,6.65,d));
}
`
