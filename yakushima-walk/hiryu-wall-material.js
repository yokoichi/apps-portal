import {smooth} from './trail.js?v=7'
// This exposed bank lies beside the cascade, above the clear pool.
// The rock material wants the steep actual land normals, not soil.
export const hiryuRockWallWeight=(z,d,y,up)=>smooth(37,41,z)*(1-smooth(51,54,z))*
 smooth(3.9,5.0,-d)*(1-smooth(7.75,9.4,-d))*smooth(.65,1.7,y)*smooth(.16,.76,1-up)
export const hiryuWallMaterialGLSL=`
float hiryuRockWallWeight(vec3 p,float d,vec3 N){
 return smoothstep(37.,41.,p.z)*(1.-smoothstep(51.,54.,p.z))*
 smoothstep(3.9,5.0,-d)*(1.-smoothstep(7.75,9.4,-d))*smoothstep(.65,1.7,p.y)*
 smoothstep(.16,.76,1.-N.y);
}
vec3 hiryuRockWall(vec3 p,vec4 tile,vec4 fine,float breakup,out float moisture,out float vegetation){
 vec2 section=vec2(p.z*.36+p.x*.61,p.y*.81+p.z*.14);
 float faces=n(section*vec2(.73,1.28)+vec2(.07,.24));
 float grains=n(section*vec2(2.1,5.3)+vec2(.061*tile.r,.42));
 float seams=n(section*vec2(1.47,.63)+vec2(.13*faces,.08));
 float joint=(1.-smoothstep(.035,.139,abs(seams-.47)))*smoothstep(.31,.72,faces);
 moisture=smoothstep(.24,.79,.48*faces+.30*tile.b+.22*grains);
 float sheen=smoothstep(.29,.77,.38*faces+.41*breakup+.21*fine.g);
 vec3 granite=mix(vec3(.122,.164,.164),vec3(.388,.431,.394),sheen);
 granite*=1.-joint*.31;
 vegetation=smoothstep(.57,.79,.57*moisture+.31*tile.g+.12*fine.r)*(1.-.47*joint);
 return mix(granite*mix(vec3(1.),vec3(.72,.84,.86),moisture*.55),
   mix(vec3(.087,.161,.079),vec3(.214,.293,.139),grains),vegetation*.51);
}
`;
