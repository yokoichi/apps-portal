// Shared scene-linear lighting and eye-space contact shadows. A rough
// dielectric (soil or moss) does not get the same highlight as a thin
// water film or the waxy upper side of a fern.
export const materialLight=`
vec3 schlick(vec3 f0,float facing){
  float a=1.-clamp(facing,0.,1.),a2=a*a;
  return f0+(1.-f0)*a2*a2*a;
}
vec3 ggxSun(vec3 N,vec3 V,vec3 L,float roughness,vec3 f0){
  vec3 H=normalize(V+L);
  float nv=max(.028,dot(N,V)),nl=max(0.,dot(N,L)),nh=max(0.,dot(N,H));
  float a=roughness*roughness,a2=a*a;
  float q=nh*nh*(a2-1.)+1.;
  float distrib=a2/(3.141593*max(.000005,q*q));
  float v=nl*sqrt(a2+(1.-a2)*nv*nv);
  float l=nv*sqrt(a2+(1.-a2)*nl*nl);
  return schlick(f0,max(0.,dot(V,H)))*distrib*.5*nl/max(.07,v+l);
}
`;

// Range and tangent are measured in view-space metres. In particular, a
// nearby projected silhouette doesn't darken an unrelated far surface.
export const contactLight=`
float cameraDepth(vec2 p){
  return .059995/max(.000021,1.000021-texture(zBuffer,p).r);
}
vec3 viewPoint(vec2 uv,float z){
  return vec3((2.*uv-1.)*z/lens,z);
}
vec3 vp(vec2 uv){return viewPoint(uv,cameraDepth(uv));}
float occludePoint(vec2 uv,vec3 C,vec3 N,float radius){
  vec3 d=vp(uv)-C;
  float w=length(d);
  float elevation=max(.0,dot(N,d)/max(.013,w)-.097);
  return min(.88,elevation)*(1.-smoothstep(radius*.52,radius*1.40,w));
}
float contactOcclusion(vec2 p,float z,float low){
  vec3 C=viewPoint(p,z);
  vec2 dx=vec2(texel.x*1.5,0.),dy=vec2(.0,texel.y*1.5);
  vec3 L=C-vp(p-dx),R=vp(p+dx)-C,D=C-vp(p-dy),U=vp(p+dy)-C;
  vec3 tangent=abs(L.z)<abs(R.z)?L:R;
  vec3 bitangent=abs(D.z)<abs(U.z)?D:U;
  vec3 normal=cross(bitangent,tangent);
  vec3 N=normal*inversesqrt(max(1e-9,dot(normal,normal)));
  float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  vec2 a=vec2(.943,.332),project=lens*.5/max(.54,z);
  int dirs=low>.5?2:4;
  float average=.0,deepest=.0;
  for(int i=0;i<4;i++){
    if(i>=dirs)break;
    float ro=(.44+.16*noise),rn=.17+.09*noise;
    vec2 outer=a*project*ro,inner=a*project*rn;
    float pos=max(occludePoint(p+outer,C,N,ro),occludePoint(p+inner,C,N,rn));
    float neg=max(occludePoint(p-outer,C,N,ro),occludePoint(p-inner,C,N,rn));
    average+=pos+neg;deepest=max(deepest,max(pos,neg));
    a=mat2(.527,.849,-.849,.527)*a;
  }
  return clamp(average*.72/float(dirs)+deepest*.30,.0,.74);
}
`;
