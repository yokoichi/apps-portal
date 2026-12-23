import {smooth} from './trail.js?v=7'
// The optional original bark study is used on exposed close bole
// surfaces as the walker enters old forest, never on startup or rocks.
export const BARK_SIZE=384
export const barkDetailNear=z=>z>141&&z<428
export const barkDetailWeight=(z,dist,up,moss)=>smooth(148,164,z)*(1-smooth(401,425,z))*
  (1-smooth(6,21,dist))*(1-smooth(.26,.79,up))*(1-smooth(.29,.91,moss))
export const barkDetailGLSL=`
float barkDetailWeight(float z,float dist,float up,float moss){
 return smoothstep(148.,164.,z)*(1.-smoothstep(401.,425.,z))*
  (1.-smoothstep(6.,21.,dist))*(1.-smoothstep(.26,.79,up))*(1.-smoothstep(.29,.91,moss));
}
`
