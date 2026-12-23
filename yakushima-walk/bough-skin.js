// Branch bark retains the transported grain and adds narrow raised
// fibers where the viewer walks beneath the aged moss boughs.
import {smooth} from './trail.js?v=7'
export const boughSkinWeight=(z,dist,moss)=>
 smooth(272,278,z)*(1-smooth(327,343,z))*(1-smooth(8,22,dist))*(1-moss)
export const boughSkinGLSL=`
float boughSkinWeight(float z,float distance,float moss){
 return smoothstep(272.,278.,z)*(1.-smoothstep(327.,343.,z))*
   (1.-smoothstep(8.,22.,distance))*(1.-moss);
}
vec3 boughBarkFibre(vec2 uv,vec4 tile,vec4 fine){
 float flex=.045*sin(uv.y*18.)+.016*sin(uv.y*46.);
 float stripe=n(vec2((uv.x+flex)*19.1,uv.y*2.34)+vec2(tile.r*.057,.17));
 float small=n(vec2((uv.x+flex)*36.1,uv.y*5.27)+vec2(tile.b*.026,.12));
 float crack=smoothstep(.45,.79,.61*stripe+.39*small);
 float ridge=smoothstep(.18,.77,.58*stripe+.25*fine.r+.17*tile.b);
 vec3 old=mix(vec3(.109,.079,.055),vec3(.337,.253,.170),ridge);
 return old*(1.-.33*crack);
}
`;
