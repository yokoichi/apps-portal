// The added original packed soil surface appears only in the old-growth
// forest tread, never in the river, deck, upper scree, or distant scene.
import {smooth} from './trail.js?v=7'
export const HUMUS_SIZE=384
export const humusDetailNear=z=>z>242&&z<337
export const humusDetailWeight=(d,z,dist)=>smooth(251,271,z)*(1-smooth(310,331,z))*
 (1-smooth(7,15,dist))*(1-smooth(1.22,1.82,Math.abs(d)))
export const humusDetailGLSL=`
float humusDetailWeight(float d,float z,float distance){
 return smoothstep(251.,271.,z)*(1.-smoothstep(310.,331.,z))*
 (1.-smoothstep(7.,15.,distance))*(1.-smoothstep(1.22,1.82,abs(d)));
}
`;
